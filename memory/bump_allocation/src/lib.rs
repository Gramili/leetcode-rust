//! Bump allocation: delovi jedan za drugim iz jednog bloka, pa sve odjednom nazad.
//!
//! Dok pogled na deo teksta postoji, u tekst ne može da se dopiše:
//! ```compile_fail,E0502
//! let mut all = String::from("aaa");
//! let a = &all[0..3];
//! all.push_str("bb");
//! println!("{a}");
//! ```
//! Mesta kao brojevi to dozvoljavaju:
//! ```
//! let mut all = String::from("aaa");
//! let a = 0..3;
//! all.push_str("bb");
//! assert_eq!(&all[a], "aaa");
//! ```

pub mod aligned;
pub mod no_drop;
pub mod parts;
pub mod ranges;
pub mod rounds;

/// Broji traženja i oslobađanja memorije u svojoj niti.
#[cfg(test)]
mod heap {
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;

    thread_local!(static SEEN: Cell<(usize, usize)> = const { Cell::new((0, 0)) });

    struct Counting;
    // SAFETY: sav posao radi `System`; ovde se samo broji. `realloc` je
    // podrazumevan, pa se svako povećanje vidi kao novo traženje.
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            SEEN.with(|s| s.update(|(a, f)| (a + 1, f)));
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            SEEN.with(|s| s.update(|(a, f)| (a, f + 1)));
            unsafe { System.dealloc(ptr, layout) }
        }
    }
    #[global_allocator]
    static COUNTING: Counting = Counting;

    /// Izvrši posao i vrati rezultat, broj traženja i oslobađanja.
    pub fn count<T>(work: impl FnOnce() -> T) -> (T, usize, usize) {
        SEEN.set((0, 0));
        let out = work();
        let (asked, freed) = SEEN.get();
        (out, asked, freed)
    }
}

#[cfg(test)]
mod tests {
    use super::heap::count;
    use super::*;
    use std::alloc::Layout;
    use std::cell::Cell;

    #[test]
    fn page_example() {
        assert_eq!(parts::run(3), "true, slobodno 5");
        assert_eq!(parts::run(8), "true, slobodno 0");
        assert_eq!(parts::run(9), "false, slobodno 5");
        assert_eq!(aligned::run(3), "16 11");
        assert_eq!(aligned::run(8), "16 16");
        assert_eq!(aligned::run(9), "24 17");
        assert_eq!(rounds::run(3), "bba-------------");
        assert_eq!(rounds::run(1), "bb--------------");
        assert_eq!(ranges::run(3), "ccccbbbaaa");
        assert_eq!(no_drop::run(3), "aaabb");
    }

    /// Hiljadu delova iz jednog bloka, i hiljadu posebnih blokova.
    #[test]
    fn one_block_for_a_thousand_parts() {
        let (_, asked, freed) = count(|| {
            let mut room = vec![0; 2000];
            let mut bump = parts::Bump { rest: &mut room };
            for _ in 0..1000 {
                assert!(bump.alloc(2, b'x').is_some());
            }
        });
        assert_eq!((asked, freed), (1, 1));
        let (_, asked, freed) = count(|| {
            for _ in 0..1000 {
                std::hint::black_box(Box::new([0u8; 2]));
            }
        });
        assert_eq!((asked, freed), (1000, 1000));
    }

    /// Slučajne dužine: delovi idu jedan za drugim, ne preklapaju se, i
    /// odbijen zahtev ne potroši ništa.
    #[test]
    fn parts_are_next_to_each_other() {
        let mut seed = 7u64;
        for _ in 0..500 {
            let mut room = vec![b'-'; 64];
            let start = room.as_ptr() as usize;
            let mut bump = parts::Bump { rest: &mut room };
            let (mut at, mut kept) = (0, Vec::new());
            for name in b'a'..=b'z' {
                seed = seed * 48271 % 2147483647;
                let size = (seed % 9) as usize;
                match bump.alloc(size, name) {
                    Some(part) => {
                        assert_eq!((part.as_ptr() as usize, part.len()), (start + at, size));
                        at += size;
                        kept.push((part, name));
                    }
                    None => assert!(at + size > 64),
                }
                assert_eq!(bump.rest.len(), 64 - at);
            }
            // Svi delovi su i dalje živi, i svaki ima svoja slova.
            assert!(kept.iter().all(|(p, name)| p.iter().all(|b| b == name)));
        }
    }

    /// Novi krug ne traži novu memoriju.
    #[test]
    fn a_new_round_asks_for_nothing() {
        let mut room = vec![0; 16];
        let (_, asked, freed) = count(|| {
            for _ in 0..100 {
                let mut bump = rounds::Bump { rest: &mut room };
                assert!(bump.alloc(16, b'x').is_some());
            }
        });
        assert_eq!((asked, freed), (0, 0));
    }

    /// Praznina pre broja, i nijedna kad broj ide prvi. Od najvećeg
    /// poravnanja ka najmanjem praznina nema ni za više tipova.
    #[test]
    fn order_decides_the_gap() {
        let places = |all: &[Layout]| {
            let mut bump = aligned::Bump { used: 0 };
            let at: Vec<usize> = all.iter().map(|&l| bump.place(l)).collect();
            (at, bump.used)
        };
        let text = Layout::array::<u8>(3).unwrap();
        let (big, small) = (Layout::new::<u64>(), Layout::new::<u16>());
        assert_eq!(places(&[text, big]), (vec![0, 8], 16));
        assert_eq!(places(&[big, text]), (vec![0, 8], 11));
        assert_eq!(places(&[text, big, small]), (vec![0, 8, 16], 18));
        assert_eq!(places(&[big, small, text]), (vec![0, 8, 10], 13));
    }

    /// Kapaciteti sa slike: najviše jedna seoba, sa 8 na 16.
    #[test]
    fn at_most_one_move() {
        for n in 1..=9 {
            let (all, asked, _) = count(|| {
                let mut all = String::with_capacity(8);
                ranges::add(&mut all, 'a', 3);
                ranges::add(&mut all, 'b', n);
                assert_eq!(all.capacity(), if n > 5 { 16 } else { 8 });
                ranges::add(&mut all, 'c', 4);
                all
            });
            let grown = 7 + n > 8;
            assert_eq!(all.capacity(), if grown { 16 } else { 8 });
            assert_eq!(asked, if grown { 2 } else { 1 });
        }
    }

    /// Prostor je vraćen, a slova oba teksta nisu. Prazan tekst nema šta
    /// da izgubi.
    #[test]
    fn letters_stay_behind() {
        let left = |a: &'static str| {
            let (_, asked, freed) = count(|| {
                let mut room = Box::new_uninit_slice(1);
                let mut bump = no_drop::Bump { rest: &mut room };
                assert!(bump.alloc(String::from(a)).is_some());
            });
            asked - freed
        };
        assert_eq!(left("aaa"), 1);
        assert_eq!(left(""), 0);
    }

    /// `Vec` stalnog kapaciteta: isto jedan blok, ali se drop zove.
    #[test]
    fn a_vec_does_drop() {
        struct Noisy<'a>(&'a Cell<usize>);
        impl Drop for Noisy<'_> {
            fn drop(&mut self) {
                self.0.update(|n| n + 1);
            }
        }
        let dropped = Cell::new(0);
        let mut room = Box::new_uninit_slice(3);
        let mut bump = no_drop::Bump { rest: &mut room };
        for _ in 0..3 {
            assert!(bump.alloc(Noisy(&dropped)).is_some());
        }
        drop(room);
        assert_eq!(dropped.get(), 0);

        let (_, asked, freed) = count(|| {
            let mut room = Vec::with_capacity(3);
            for _ in 0..3 {
                room.push(Noisy(&dropped));
            }
        });
        assert_eq!((dropped.get(), asked, freed), (3, 1, 1));
    }

    /// Tipovi kojima drop ne treba, i jedan kome treba.
    #[test]
    fn who_needs_drop() {
        use std::mem::needs_drop;
        assert!(!needs_drop::<u64>() && !needs_drop::<&str>());
        assert!(needs_drop::<String>());
    }
}
