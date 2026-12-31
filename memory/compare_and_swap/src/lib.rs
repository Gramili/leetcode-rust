//! Compare-and-swap and ABA: vrednost je ista kao pre, a u međuvremenu se sve promenilo.
//!
//! Raspored niti je ulaz: glavna nit zastane između čitanja i zamene, sačeka da druga uradi zadat
//! broj poteza, pa nastavi. Zato je ishod isti u svakom pokretanju.
//!
//! Dokumentovano ponašanje: `Ok` i `Err` nose vrednost koja je zatečena.
//! ```
//! use std::sync::atomic::{AtomicU32, Ordering::SeqCst};
//! let head = AtomicU32::new(0);
//! assert_eq!(head.compare_exchange(0, 1, SeqCst, SeqCst), Ok(0));
//! assert_eq!(head.compare_exchange(0, 7, SeqCst, SeqCst), Err(1));
//! assert_eq!(head.load(SeqCst), 1);
//! ```

pub mod lock;
pub mod naked;
pub mod short_version;
pub mod taken;
pub mod versioned;

/// Broji šta je ova nit tražila od alokatora.
#[cfg(test)]
mod heap {
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;

    // Broj traženja, i ukupno bajtova.
    thread_local!(static SEEN: Cell<(usize, usize)> = const { Cell::new((0, 0)) });

    struct Watching;
    unsafe impl GlobalAlloc for Watching {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            SEEN.with(|s| s.update(|(n, size)| (n + 1, size + layout.size())));
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            unsafe { System.dealloc(ptr, layout) }
        }
    }
    #[global_allocator]
    static WATCHING: Watching = Watching;

    pub fn watch<T>(work: impl FnOnce() -> T) -> (T, (usize, usize)) {
        SEEN.set((0, 0));
        let out = work();
        (out, SEEN.get())
    }
}

#[cfg(test)]
mod tests {
    use super::heap::watch;
    use super::*;
    use std::sync::Mutex;
    use std::sync::atomic::Ordering::SeqCst;
    use std::sync::atomic::{AtomicBool, AtomicU32, AtomicU64};
    use std::thread;

    #[test]
    fn page_example() {
        assert_eq!(taken::run(4), "glavna: 4, druga: [0, 1, 2, 3]");
        assert_eq!(naked::run(4), "glavna: 0 i 1, druga: [1, 2]");
        assert_eq!(versioned::run(4), "glavna: 0 i 3, druga: [1, 2]");
        assert_eq!(short_version::run(4), "glavna: 0 i 1, druga: [1, 2]");
        assert_eq!(lock::run(4), "glavna: 0 i 1, druga: [2, 3]");
    }

    /// Da li je neko mesto u ispisu dato dvaput.
    fn twice(text: &str) -> bool {
        let mut seen: Vec<char> = text.chars().filter(char::is_ascii_digit).collect();
        let all = seen.len();
        seen.sort_unstable();
        seen.dedup();
        seen.len() != all
    }

    /// Greška postoji samo u rasporedu u kome se vrh vrati na isti broj.
    #[test]
    fn only_the_fourth_move_breaks_it() {
        for moves in 0..=4 {
            assert_eq!(twice(&naked::run(moves)), moves == 4, "{moves}");
            assert_eq!(twice(&short_version::run(moves)), moves == 4);
            assert!(!twice(&versioned::run(moves)));
            assert!(!twice(&taken::run(moves)));
            assert!(!twice(&lock::run(moves)));
        }
    }

    /// Bez glavne niti u sredini, `pop` i `push` rade tačno i bez verzije.
    #[test]
    fn one_thread_never_sees_it() {
        let free = naked::Stack::full();
        assert_eq!(naked::second(&free, 4), [1, 2]);
        assert_eq!([free.pop(), free.pop(), free.pop()], [0, 3, 4]);
    }

    /// Četiri niti uzimaju i vraćaju. Svako mesto u svakom trenutku ima najviše jednog vlasnika.
    #[test]
    fn versions_hold_under_real_threads() {
        let free = versioned::Stack::full();
        let busy = [const { AtomicBool::new(false) }; 5];
        thread::scope(|scope| {
            for _ in 0..4 {
                scope.spawn(|| {
                    for _ in 0..20_000 {
                        let place = free.pop();
                        assert!(!busy[place as usize].swap(true, SeqCst));
                        busy[place as usize].store(false, SeqCst);
                        free.push(place);
                    }
                });
            }
        });
        let mut all: Vec<u32> = (0..5).map(|_| free.pop()).collect();
        all.sort_unstable();
        assert_eq!(all, [0, 1, 2, 3, 4]);
    }

    /// Blokovi sa slike. Ono što sama nit traži pri nastanku se ne crta.
    #[test]
    fn blocks_from_the_page() {
        let free = naked::Stack::full();
        let (held, asked) = watch(|| naked::second(&free, 4));
        assert_eq!((held.len(), held.capacity(), asked), (2, 4, (1, 16)));
        let free = naked::Stack::full();
        assert_eq!(watch(|| naked::second(&free, 0)).1, (0, 0));
        let (_, asked) = watch(|| Mutex::new(vec![4u32, 3, 2, 1, 0]));
        assert_eq!(asked, (1, 20));
    }

    #[test]
    fn sizes_on_the_page() {
        assert_eq!(size_of::<AtomicU32>(), 4);
        assert_eq!(size_of::<AtomicU64>(), 8);
        assert_eq!(size_of::<naked::Stack>(), 24);
        assert_eq!(size_of::<versioned::Stack>(), 32);
        assert_eq!(size_of::<short_version::Stack>(), 24);
        assert_eq!(size_of::<Mutex<Vec<u32>>>(), 32);
    }

    /// Zamena je jedna naredba procesora, sa verzijom ili bez nje.
    #[test]
    #[cfg(all(target_arch = "x86_64", target_os = "linux"))]
    fn one_instruction_either_way() {
        let code = "
            use std::sync::atomic::{AtomicU32, AtomicU64, Ordering::SeqCst};
            pub fn a(x: &AtomicU32, o: u32, n: u32) -> bool { x.compare_exchange(o, n, SeqCst, SeqCst).is_ok() }
            pub fn b(x: &AtomicU64, o: u64, n: u64) -> bool { x.compare_exchange(o, n, SeqCst, SeqCst).is_ok() }
        ";
        let dir = std::env::temp_dir().join(format!("cas_{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let (rs, asm) = (dir.join("cas.rs"), dir.join("cas.s"));
        std::fs::write(&rs, code).unwrap();
        let done = std::process::Command::new("rustc")
            .args(["--edition", "2021", "--crate-type", "lib", "-O"])
            .args(["--emit", "asm", "-o"])
            .args([&asm, &rs])
            .status()
            .unwrap();
        assert!(done.success());
        let text = std::fs::read_to_string(&asm).unwrap();
        std::fs::remove_dir_all(&dir).unwrap();
        let count = |what: &str| text.lines().filter(|l| l.contains(what)).count();
        assert_eq!((count("cmpxchgl"), count("cmpxchgq")), (1, 1));
        assert_eq!(count("lock"), 2);
    }
}
