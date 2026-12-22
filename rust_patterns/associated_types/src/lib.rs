//! Associated types vs generic parameters: cena veštačke trave u trakama, sa trait-om
//! za množenje čiji su tipovi svi parametri, svi pridruženi, i podeljeni
//! kao u `std::ops::Mul`.
//!
//! Dva rezultata za isti par, a tip nije napisan:
//!
//! ```compile_fail,E0283
//! use pat_associated_types::all_params::*;
//! let floor = Meters(12).times(Meters(2));
//! ```
//!
//! U lancu je greška druga, jer se nad nepoznatim tipom zove metoda:
//!
//! ```compile_fail,E0282
//! use pat_associated_types::all_params::*;
//! let money: Money = Meters(12).times(Meters(2)).times(Price(900));
//! ```
//!
//! Oba tipa pridružena: drugi `impl` za isti tip se odbija.
//!
//! ```compile_fail,E0119
//! struct Meters(u32);
//! struct Area(u32);
//! trait Times {
//!     type Rhs;
//!     type Output;
//!     fn times(self, rhs: Self::Rhs) -> Self::Output;
//! }
//! impl Times for Meters {
//!     type Rhs = Meters;
//!     type Output = Area;
//!     fn times(self, width: Meters) -> Area { Area(self.0 * width.0) }
//! }
//! impl Times for Meters {
//!     type Rhs = u32;
//!     type Output = Meters;
//!     fn times(self, count: u32) -> Meters { Meters(self.0 * count) }
//! }
//! ```
//!
//! Podeljeno: drugi rezultat za isti par se odbija tamo gde je napisan.
//!
//! ```compile_fail,E0119
//! use std::ops::Mul;
//! struct Meters(u32);
//! impl Mul<Meters> for Meters {
//!     type Output = u32;
//!     fn mul(self, width: Meters) -> u32 { self.0 * width.0 }
//! }
//! impl Mul<Meters> for Meters {
//!     type Output = u64;
//!     fn mul(self, width: Meters) -> u64 { u64::from(self.0 * width.0) }
//! }
//! ```
//!
//! Parametar koji se u strukturi ne vidi mora ipak da se nosi:
//!
//! ```compile_fail,E0392
//! trait Source<R> { fn read(&self) -> R; }
//! struct Log<S: Source<R>, R> { source: S }
//! ```
//!
//! A u `impl` bloku bez njega ne može:
//!
//! ```compile_fail,E0207
//! trait Source<R> { fn read(&self) -> R; }
//! struct Log<S> { source: S }
//! impl<S: Source<R>, R> Log<S> {
//!     fn last(&self) -> R { self.source.read() }
//! }
//! ```
//!
//! `into` ima više odgovora, i `%` ima više desnih strana:
//!
//! ```compile_fail,E0284
//! let (n, total) = (7_u32, 100_u64);
//! let rest: u64 = total % n.into();
//! ```
//!
//! Drugi celobrojni `Rhs` obara poziv sa golim brojem, `m * 3`:
//!
//! ```compile_fail,E0277
//! use std::ops::Mul;
//! struct Meters(u32);
//! impl Mul<u32> for Meters {
//!     type Output = Meters;
//!     fn mul(self, n: u32) -> Meters { Meters(self.0 * n) }
//! }
//! impl Mul<u8> for Meters {
//!     type Output = Meters;
//!     fn mul(self, n: u8) -> Meters { Meters(self.0 * u32::from(n)) }
//! }
//! let strip = Meters(4) * 3;
//! ```
//!
//! Iza `dyn` pridruženi tip mora da se navede:
//!
//! ```compile_fail,E0191
//! let days: Box<dyn Iterator> = Box::new(0..3);
//! ```

pub mod all_associated;
pub mod all_params;
pub mod split;

#[cfg(test)]
mod tests {
    use super::{all_associated, all_params, split};

    fn by_params(l: u32, n: u32, w: u32, p: u32) -> u32 {
        use all_params::*;
        cost(Meters(l), n, Meters(w), Price(p)).0
    }

    fn by_associated(l: u32, n: u32, w: u32, p: u32) -> u32 {
        use all_associated::*;
        cost(Meters(l), n, Meters(w), Price(p)).0
    }

    fn by_split(l: u32, n: u32, w: u32, p: u32) -> u32 {
        use split::*;
        cost(Meters(l), n, Meters(w), Price(p)).0
    }

    #[test]
    fn page_example() {
        assert_eq!(by_params(25, 4, 2, 900), 180_000);
        assert_eq!(by_associated(25, 4, 2, 900), 180_000);
        assert_eq!(by_split(25, 4, 2, 900), 180_000);
    }

    #[test]
    fn all_agree() {
        for l in 0..8 {
            for n in 0..5 {
                for w in 0..5 {
                    let expected = l * n * w * 250;
                    assert_eq!(by_params(l, n, w, 250), expected);
                    assert_eq!(by_associated(l, n, w, 250), expected);
                    assert_eq!(by_split(l, n, w, 250), expected);
                }
            }
        }
    }

    /// Dok za par postoji samo jedan rezultat, napomena o tipu ne treba.
    /// Zato se greška pojavi tek kad neko doda drugi `impl`.
    #[test]
    fn single_impl_hides_the_problem() {
        struct Meters(u32);
        struct Area(u32);
        trait Times<Rhs, Out> {
            fn times(self, rhs: Rhs) -> Out;
        }
        impl Times<Meters, Area> for Meters {
            fn times(self, width: Meters) -> Area {
                Area(self.0 * width.0)
            }
        }
        let floor = Meters(12).times(Meters(2));
        assert_eq!(floor.0, 24);
    }

    /// Sa pridruženim tipom i opšta funkcija nosi jedan parametar.
    #[test]
    fn generic_code_names_the_output() {
        use std::ops::Mul;
        fn square<T: Mul + Copy>(x: T) -> T::Output {
            x * x
        }
        assert_eq!(square(split::Meters(5)).0, 25);
        assert_eq!(square(5_u8), 25);
    }

    /// Kad pozivalac zaista bira, parametar je ispravan.
    #[test]
    fn from_has_many_answers() {
        assert_eq!(u64::from(7_u8), 7);
        assert_eq!(u64::from(7_u32), 7);
        assert_eq!(u64::from(true), 1);
        let (n, total) = (7_u32, 100_u64);
        assert_eq!(total % u64::from(n), 2);
    }

    /// Dva `impl`-a za isti tip menjaju i pozive koji su ranije radili:
    /// ares se bira samo napisanim tipom.
    #[test]
    fn caller_must_pick() {
        use all_params::*;
        let yard: Ares = Meters(40).times(Meters(25));
        assert_eq!(yard.0, 10);
        let floor = Times::<_, Area>::times(Meters(40), Meters(25));
        assert_eq!(floor.0, 1000);
    }

    /// Struktura sa parametrom koji ne koristi: `PhantomData` ga nosi.
    #[test]
    fn parameter_travels_with_the_struct() {
        use std::marker::PhantomData;
        trait Source<R> {
            fn read(&self) -> R;
        }
        struct Log<S, R> {
            source: S,
            _reading: PhantomData<R>,
        }
        impl<S: Source<R>, R> Log<S, R> {
            fn last(&self) -> R {
                self.source.read()
            }
        }
        // Isto sa pridruženim tipom: jedan parametar i nijedno polje viška.
        trait Named {
            type Reading;
            fn read(&self) -> Self::Reading;
        }
        struct Short<S> {
            source: S,
        }
        impl<S: Named> Short<S> {
            fn last(&self) -> S::Reading {
                self.source.read()
            }
        }
        struct Probe;
        impl Source<i32> for Probe {
            fn read(&self) -> i32 {
                21
            }
        }
        impl Named for Probe {
            type Reading = i32;
            fn read(&self) -> i32 {
                21
            }
        }
        let long: Log<Probe, i32> = Log {
            source: Probe,
            _reading: PhantomData,
        };
        assert_eq!((long.last(), Short { source: Probe }.last()), (21, 21));
    }

    /// Broj levo je poseban par; naš tip desno dozvoljava taj `impl`.
    #[test]
    fn number_on_the_left() {
        use std::ops::Mul;
        struct Kilos(u32);
        impl Mul<Kilos> for u32 {
            type Output = Kilos;
            fn mul(self, k: Kilos) -> Kilos {
                Kilos(self * k.0)
            }
        }
        assert_eq!((3 * Kilos(4)).0, 12);
    }
}
