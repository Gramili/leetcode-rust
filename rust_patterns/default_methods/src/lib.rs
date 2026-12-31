//! Small required core, default methods: da li na nekom mestu ima
//! dovoljno robe. Sve metode obavezne, jedna obavezna, i slobodne funkcije.
//!
//! Bez obavezne metode nema ni tipa:
//!
//! ```compile_fail,E0046
//! use pat_default_methods::small_core::Stock;
//! struct Truck;
//! impl Stock for Truck {}
//! ```
//!
//! Slobodna funkcija se ne može preklopiti iz `impl` bloka:
//!
//! ```compile_fail,E0407
//! use pat_default_methods::free_functions::Stock;
//! struct Truck;
//! impl Stock for Truck {
//!     fn count(&self) -> u32 { 0 }
//!     fn covers(&self, want: u32) -> bool { want == 0 }
//! }
//! ```
//!
//! Nova podrazumevana metoda može da se sudari sa istim imenom iz drugog
//! trait-a, i tada poziv više nije jasan:
//!
//! ```compile_fail,E0034
//! use pat_default_methods::small_core::{Shelf, Stock};
//! trait Order { fn missing(&self, want: u32) -> u32 { want } }
//! impl Order for Shelf {}
//! let left = Shelf(4).missing(6);
//! ```

pub mod all_required;
pub mod free_functions;
pub mod small_core;

#[cfg(test)]
mod tests {
    use super::{all_required, free_functions, small_core};
    use small_core::Stock;
    use std::cell::Cell;

    macro_rules! solve {
        ($module:ident, $shelf:expr, $boxes:expr, $held:expr, $want:expr) => {{
            use $module::{Boxes, Reserved, Shelf, report};
            let (total, held) = $held;
            let boxes = Boxes($boxes.to_vec());
            let reserved = Reserved { total, held };
            report(&[&Shelf($shelf), &boxes, &reserved], $want)
        }};
    }

    #[test]
    fn page_example() {
        let want = 6;
        let good = vec![(false, 2), (true, 0), (false, 1)];
        let first = solve!(all_required, 4, [3, 5, 2, 6], (9, 4), want);
        // „Ima dovoljno“, a fali jedan: dva odgovora istog mesta.
        assert_eq!(first, [(false, 2), (true, 0), (true, 1)]);
        let core = solve!(small_core, 4, [3, 5, 2, 6], (9, 4), want);
        assert_eq!(core, good);
        let free = solve!(free_functions, 4, [3, 5, 2, 6], (9, 4), want);
        assert_eq!(free, good);
    }

    /// Dva odgovora se slažu za svaki ulaz: ima dovoljno tačno kad ne
    /// fali ništa. Prvo rešenje to krši samo kod rezervacija.
    #[test]
    fn answers_agree() {
        for want in 0..=9 {
            for a in 0..=6 {
                for b in 0..=6 {
                    let boxes = [a, 0, b];
                    let core = solve!(small_core, a, boxes, (a, b), want);
                    let free = solve!(free_functions, a, boxes, (a, b), want);
                    assert_eq!(core, free);
                    assert!(core.iter().all(|&(ok, m)| ok == (m == 0)));
                    let first = solve!(all_required, a, boxes, (a, b), want);
                    assert_eq!(first[..2], core[..2]);
                    let wrong = a >= want && a.saturating_sub(b) < want;
                    assert_eq!(first[2] != core[2], wrong);
                }
            }
        }
        assert_eq!(solve!(small_core, 0, [], (0, 0), 0), [(true, 0); 3]);
    }

    /// Preklopljena metoda stane ranije: do velike kutije i ne stigne.
    /// Zbir svih kutija bi ovde prešao u32.
    #[test]
    fn override_stops_early() {
        let boxes = small_core::Boxes(vec![3, 5, u32::MAX]);
        assert!(boxes.covers(6));
        // I preko &dyn se zove preklopljena, a ne podrazumevana.
        let place: &dyn Stock = &boxes;
        assert!(place.covers(6));
    }

    /// Omotač koji prosledi samo obaveznu metodu izgubi preklapanje.
    #[test]
    fn wrapper_loses_the_override() {
        struct Fast(Cell<u32>);
        impl Stock for Fast {
            fn count(&self) -> u32 {
                self.0.set(self.0.get() + 1);
                10
            }
            fn covers(&self, want: u32) -> bool {
                want <= 10
            }
        }
        struct Short<'a>(&'a Fast);
        impl Stock for Short<'_> {
            fn count(&self) -> u32 {
                self.0.count()
            }
        }
        struct Full<'a>(&'a Fast);
        impl Stock for Full<'_> {
            fn count(&self) -> u32 {
                self.0.count()
            }
            fn covers(&self, want: u32) -> bool {
                self.0.covers(want)
            }
            fn missing(&self, want: u32) -> u32 {
                self.0.missing(want)
            }
        }
        let fast = Fast(Cell::new(0));
        assert!(fast.covers(6) && Full(&fast).covers(6));
        assert_eq!(fast.0.get(), 0);
        assert!(Short(&fast).covers(6));
        assert_eq!(fast.0.get(), 1);
    }

    /// Slika iz „Dublje“: dve podrazumevane koje zovu jedna drugu.
    trait Circular {
        fn is_empty(&self) -> bool {
            !self.has_any()
        }
        fn has_any(&self) -> bool {
            !self.is_empty()
        }
    }

    /// Dovoljno je napisati bilo koju od dve, i krug je prekinut.
    #[test]
    fn one_of_two_breaks_the_circle() {
        struct A;
        impl Circular for A {
            fn has_any(&self) -> bool {
                true
            }
        }
        struct B;
        impl Circular for B {
            fn is_empty(&self) -> bool {
                false
            }
        }
        assert!(!A.is_empty() && B.has_any());
    }

    /// Pada namerno; pušta ga samo test ispod, kao poseban program.
    /// Uz optimizaciju se umesto pada vrti bez kraja, pa ga tamo nema.
    #[cfg(debug_assertions)]
    #[test]
    #[ignore = "prepuni stack"]
    fn empty_impl_overflows() {
        struct Neither;
        impl Circular for Neither {}
        assert!(Neither.is_empty());
    }

    #[cfg(debug_assertions)]
    #[test]
    fn empty_impl_compiles_and_crashes() {
        let out = std::process::Command::new(std::env::current_exe().unwrap())
            .args(["--ignored", "--exact", "tests::empty_impl_overflows"])
            .output()
            .unwrap();
        assert!(!out.status.success());
        let text = String::from_utf8_lossy(&out.stderr);
        assert!(text.contains("has overflowed its stack"), "{text}");
    }

    /// Iz std: `Iterator` traži samo `next`, a `Read` samo `read`.
    #[test]
    fn standard_library() {
        use std::io::Read;
        struct Countdown(u32);
        impl Iterator for Countdown {
            type Item = u32;
            fn next(&mut self) -> Option<u32> {
                self.0 = self.0.checked_sub(1)?;
                Some(self.0)
            }
        }
        assert_eq!(Countdown(4).map(|x| x * 10).sum::<u32>(), 60);
        struct Zeros(usize);
        impl Read for Zeros {
            fn read(&mut self, buf: &mut [u8]) -> std::io::Result<usize> {
                let n = buf.len().min(self.0);
                buf[..n].fill(b'0');
                self.0 -= n;
                Ok(n)
            }
        }
        let mut text = String::new();
        assert_eq!(Zeros(5).read_to_string(&mut text).unwrap(), 5);
        assert_eq!(text, "00000");
    }
}
