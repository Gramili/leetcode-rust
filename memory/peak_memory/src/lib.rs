//! Peak memory: koliko je najviše zauzeto u jednom trenutku.

pub mod by_line;
pub mod doubled;
pub mod released;
pub mod whole;

#[cfg(test)]
mod tests {
    use super::*;
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;
    use std::fs::File;
    use std::io::Read;

    // Bajtova zauzeto u ovoj niti sada, i najviše do sada.
    thread_local!(static HELD: Cell<(isize, isize)> = const {
        Cell::new((0, 0))
    });

    fn change(by: isize) {
        let (now, peak) = HELD.get();
        HELD.set((now + by, peak.max(now + by)));
    }

    /// `realloc` nije napisan, pa se preseljenje broji u najgorem obliku:
    /// nov blok postoji pre nego što se stari vrati.
    struct Counting;

    // SAFETY: sve radi System; ovde se samo broji.
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            change(layout.size() as isize);
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            change(-(layout.size() as isize));
            unsafe { System.dealloc(ptr, layout) }
        }
    }

    #[global_allocator]
    static COUNTING: Counting = Counting;

    /// Najviše zauzeto dok posao traje, bez onoga od ranije.
    fn peak<T>(work: impl FnOnce() -> T) -> isize {
        HELD.set((0, 0));
        drop(work());
        HELD.get().1
    }

    #[test]
    fn page_example() {
        assert_eq!(whole::run(5), 1300);
        assert_eq!(released::run(5), 40);
        assert_eq!(doubled::run(5), "8, 5");
        assert_eq!(by_line::run(5), 1300);
    }

    /// Najveći broj ispod svake slike, za sve ulaze sa stranice.
    #[test]
    fn peaks_on_the_picture() {
        let whole = [76, 80, 88, 96, 212, 216];
        for (n, whole) in (1..=6).zip(whole) {
            assert_eq!(peak(|| whole::run(n)), whole);
            let bytes = 4 * n as isize;
            assert_eq!(peak(|| released::run(n)), 3 * bytes);
            let grown = if n > 4 { 16 + 32 } else { 16 };
            assert_eq!(peak(|| doubled::grown(n)), grown);
            assert_eq!(peak(|| doubled::exact(n)), bytes);
            assert_eq!(peak(|| by_line::run(n)), 8 + 8);
        }
    }

    /// Veličine blokova iz trake ispod prve dve slike.
    #[test]
    fn blocks_on_the_picture() {
        for n in 1..=6 {
            let file = "120\n340\n250\n110\n480\n200\n";
            let mut text = String::new();
            (&file.as_bytes()[..4 * n])
                .read_to_string(&mut text)
                .unwrap();
            assert_eq!(text.capacity(), (4 * n).max(8));
            let rows: Vec<&str> = text.lines().collect();
            assert_eq!(size_of::<&str>(), 16);
            assert_eq!(rows.capacity(), if n > 4 { 8 } else { 4 });
        }
    }

    /// Drugi program kad se `drop(text)` izostavi: tekst čeka kraj.
    #[test]
    fn without_the_early_drop() {
        let late = |n: usize| {
            let text = "120\n".repeat(n);
            let mut sums: Vec<u32> = Vec::with_capacity(n);
            sums.extend(text.lines().map(|r| r.parse::<u32>().unwrap()));
            let report = String::with_capacity(8 * n);
            (text.len(), sums, report)
        };
        assert_eq!(peak(|| late(5)), 20 + 20 + 40);
        assert_eq!(peak(|| released::run(5)), 20 + 40);
    }

    /// Tabela sa poslednjeg taba: prava datoteka, 100.000 redova po 8
    /// bajtova.
    #[test]
    fn a_real_file() {
        let n = 100_000;
        let name = format!("peak_memory_{}.txt", std::process::id());
        let path = std::env::temp_dir().join(name);
        std::fs::write(&path, "0001234\n".repeat(n)).unwrap();
        let mut sums = [0; 3];
        let whole = peak(|| sums[0] = whole::sum(File::open(&path).unwrap()));
        let lazy = peak(|| {
            let text = std::fs::read_to_string(&path).unwrap();
            sums[1] = text.lines().map(|r| r.parse::<u32>().unwrap()).sum();
        });
        let lines = peak(|| {
            sums[2] = by_line::sum(File::open(&path).unwrap(), 8 * 1024);
        });
        std::fs::remove_file(&path).unwrap();
        assert_eq!(sums, [1234 * n as u32; 3]);
        // Tekst, i niz pogleda dok se seli iz bloka u dvaput veći.
        assert_eq!(whole, 800_000 + 16 * (65_536 + 131_072));
        assert_eq!((lazy, lines), (800_000, 8 * 1024 + 8));
    }
}
