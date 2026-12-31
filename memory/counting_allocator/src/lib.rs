//! Counting allocator: brojač ispred sistemskog alokatora, i šta može
//! pogrešno da izbroji.
//!
//! U programu sme da postoji samo jedan `#[global_allocator]`. Zato je
//! ovde običan modul samo `forwarded`, a ostala dva programa se prevode i
//! puštaju kao posebni programi, u testovima iz dokumentacije ispod.
//!
//! ```compile_fail,E0277
#![doc = include_str!("../fail/plain_cell.rs")]
//! ```

pub mod forwarded;

/// ```standalone_crate
#[doc = include_str!("counted.rs")]
/// fn main() {
///     let bytes = [16, 16, 16, 16, 48, 48];
///     for n in 1..=6 {
///         let times = if n > 4 { 2 } else { 1 };
///         assert_eq!(run(n), format!("{times}, {}", bytes[n - 1]));
///     }
///     // Dalje se udvostručava: 16 + 32 + 64 + ... + 4096.
///     assert_eq!(run(1000), "9, 8176");
/// }
/// ```
#[cfg(doctest)]
pub struct Counted;

/// ```standalone_crate
#[doc = include_str!("by_thread.rs")]
/// fn main() {
///     for n in (1..=6).cycle().take(300) {
///         assert_eq!(run(n), format!("{}, 1", n + 1));
///     }
/// }
/// ```
#[cfg(doctest)]
pub struct ByThread;

#[cfg(test)]
mod tests {
    use super::forwarded::{asked, run};
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;
    use std::fmt::Write;
    use std::hint::black_box;

    #[test]
    fn page_example() {
        for n in 1..=6 {
            let grown = if n > 4 { "1 + 1" } else { "1 + 0" };
            assert_eq!(run(n), grown);
        }
        assert_eq!(run(1000), "1 + 8");
    }

    /// Napisane su samo dve obavezne funkcije; `realloc` i `alloc_zeroed`
    /// su podrazumevane, pa obe prolaze kroz `alloc`.
    struct Bare(Cell<usize>);
    unsafe impl GlobalAlloc for Bare {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            self.0.set(self.0.get() + 1);
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            unsafe { System.dealloc(ptr, layout) }
        }
    }

    #[test]
    fn the_default_ones_go_through_alloc() {
        let bare = Bare(Cell::new(0));
        let old = Layout::array::<u32>(4).unwrap();
        let new = Layout::array::<u32>(8).unwrap();
        // SAFETY: veličine nisu nula, a blok se vraća sa istim opisom.
        unsafe {
            let p = bare.alloc_zeroed(old).cast::<u32>();
            assert_eq!(bare.0.get(), 1);
            assert_eq!(*p.cast::<[u32; 4]>(), [0; 4]);
            p.write(7);
            let q = bare.realloc(p.cast(), old, new.size()).cast::<u32>();
            // Nov blok je tražen dok stari još postoji: adresa je druga.
            assert_eq!((bare.0.get(), q.read()), (2, 7));
            assert_ne!(p.addr(), q.addr());
            bare.dealloc(q.cast(), new);
        }
    }

    /// Tabela „šta stvarno traži“ sa poslednjeg taba.
    #[test]
    fn what_common_lines_ask_for() {
        let words = ["ana", "ivo", "mia"];
        let of = |a: super::forwarded::Asked| (a.new, a.zeroed, a.resized);
        assert_eq!(of(asked(Vec::<u32>::new).1), (0, 0, 0));
        assert_eq!(of(asked(|| String::from("ana")).1), (1, 0, 0));
        assert_eq!(of(asked(|| words.concat()).1), (1, 0, 0));
        assert_eq!(of(asked(|| words.join("-")).1), (1, 0, 0));
        let owned = || words.map(String::from).to_vec();
        assert_eq!(of(asked(owned).1), (7, 0, 0));
        let owned = || words.iter().map(|w| w.to_string()).collect();
        assert_eq!(of(asked::<Vec<String>>(owned).1), (4, 0, 0));
        assert_eq!(of(asked(|| vec![0u8; 100]).1), (0, 1, 0));
        let odd = || (1..=9u32).filter(|x| x % 2 == 1).collect();
        assert_eq!(of(asked::<Vec<u32>>(odd).1), (1, 0, 1));
        let all = || (1..=9u32).collect();
        assert_eq!(of(asked::<Vec<u32>>(all).1), (1, 0, 0));
        assert_eq!(of(asked(|| "Ana".to_lowercase()).1), (1, 0, 0));
        assert_eq!(of(asked(|| black_box(Box::new(()))).1), (0, 0, 0));
    }

    /// Obična provera, kakva sme da stoji u svakom projektu: posle prvog
    /// kruga petlja ne traži više ništa.
    #[test]
    fn a_reused_buffer_asks_once() {
        let mut line = String::new();
        let (_, asked) = asked(|| {
            for x in 0..100 {
                line.clear();
                write!(line, "{x}").unwrap();
            }
        });
        assert_eq!((asked.new, asked.resized), (1, 0));
    }
}
