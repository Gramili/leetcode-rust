//! Sealed trait instead of open trait: biblioteka sa prevoznicima, kojoj u
//! verziji 1.1 stiže nova obavezna metoda. Otvoren trait, zapečaćen, i enum.
//!
//! Tuđ tip napisan uz verziju 1.0, koja nije imala `days`, prolazi:
//!
//! ```
//! mod v1_0 {
//!     pub trait Carrier {
//!         fn name(&self) -> &str;
//!         fn price(&self, grams: u32) -> u32;
//!     }
//! }
//! use v1_0::Carrier;
//! struct Drone;
//! impl Carrier for Drone {
//!     fn name(&self) -> &str { "dron" }
//!     fn price(&self, grams: u32) -> u32 { 900 + grams }
//! }
//! assert_eq!(Drone.price(100), 1000);
//! ```
//!
//! Isti tip uz verziju 1.1, bez ijedne izmene u njemu:
//!
//! ```compile_fail,E0046
//! use pat_sealed_trait::open::Carrier;
//! struct Drone;
//! impl Carrier for Drone {
//!     fn name(&self) -> &str { "dron" }
//!     fn price(&self, grams: u32) -> u32 { 900 + grams }
//! }
//! ```
//!
//! Zapečaćen trait odbija tuđ tip odmah, i kad su sve metode tu:
//!
//! ```compile_fail,E0277
//! use pat_sealed_trait::sealed::Carrier;
//! struct Drone;
//! impl Carrier for Drone {
//!     fn name(&self) -> &str { "dron" }
//!     fn price(&self, grams: u32) -> u32 { 900 + grams }
//!     fn days(&self) -> u32 { 1 }
//! }
//! ```
//!
//! Ni pečat ne može da se stavi spolja, jer je modul privatan:
//!
//! ```compile_fail,E0603
//! struct Drone;
//! impl pat_sealed_trait::sealed::private::Sealed for Drone {}
//! ```
//!
//! Zvati i primati zapečaćen trait sme svako:
//!
//! ```
//! use pat_sealed_trait::sealed::{Carrier, Post};
//! fn cheap(carrier: &impl Carrier) -> bool {
//!     carrier.price(500) < 300
//! }
//! assert!(cheap(&Post));
//! ```
//!
//! Za enum nema ni šta da se implementira:
//!
//! ```compile_fail,E0404
//! use pat_sealed_trait::closed::Carrier;
//! struct Drone;
//! impl Carrier for Drone {}
//! ```
//!
//! Uz `non_exhaustive` tuđ `match` bez grane `_` ne prolazi ni danas:
//!
//! ```compile_fail,E0004
//! use pat_sealed_trait::closed::Carrier;
//! fn icon(carrier: Carrier) -> char {
//!     match carrier {
//!         Carrier::Post => 'P',
//!         Carrier::Courier { .. } => 'K',
//!     }
//! }
//! ```
//!
//! Zapečaćena samo jedna metoda: tuđ tip sme, ali `code` ne vidi:
//!
//! ```
//! mod posta {
//!     mod private { pub struct Token; }
//!     pub trait Carrier {
//!         fn price(&self, grams: u32) -> u32;
//!         #[doc(hidden)]
//!         fn code(&self, _: private::Token) -> u8 { 0 }
//!     }
//!     pub fn code_of(carrier: &dyn Carrier) -> u8 {
//!         carrier.code(private::Token)
//!     }
//! }
//! struct Drone;
//! impl posta::Carrier for Drone {
//!     fn price(&self, grams: u32) -> u32 { 900 + grams }
//! }
//! assert_eq!(posta::code_of(&Drone), 0);
//! ```
//!
//! Pokušaj da se ta metoda zameni spolja:
//!
//! ```compile_fail,E0603
//! mod posta {
//!     mod private { pub struct Token; }
//!     pub trait Carrier {
//!         fn price(&self, grams: u32) -> u32;
//!         fn code(&self, _: private::Token) -> u8 { 0 }
//!     }
//! }
//! struct Drone;
//! impl posta::Carrier for Drone {
//!     fn price(&self, grams: u32) -> u32 { 900 + grams }
//!     fn code(&self, _: posta::private::Token) -> u8 { 7 }
//! }
//! ```
//!
//! Opšta implementacija pečata otvara vrata koja je trebalo da zatvori:
//!
//! ```
//! mod posta {
//!     mod private {
//!         pub trait Sealed {}
//!         impl<T: std::fmt::Debug> Sealed for T {}
//!     }
//!     pub trait Carrier: private::Sealed {}
//! }
//! #[derive(Debug)]
//! struct Drone;
//! impl posta::Carrier for Drone {}
//! ```
//!
//! Podrazumevano telo sa istim imenom može da se sudari sa tuđim trait-om:
//!
//! ```compile_fail,E0034
//! trait Carrier { fn days(&self) -> u32 { 3 } }
//! trait Tracking { fn days(&self) -> u32; }
//! struct Drone;
//! impl Carrier for Drone {}
//! impl Tracking for Drone { fn days(&self) -> u32 { 1 } }
//! let days = Drone.days();
//! ```
//!
//! I standardna biblioteka ima zapečaćene trait-ove:
//!
//! ```compile_fail,E0277
//! use std::ffi::OsStr;
//! use std::os::unix::ffi::OsStrExt;
//! struct Mine;
//! impl OsStrExt for Mine {
//!     fn from_bytes(_: &[u8]) -> &Mine { &Mine }
//!     fn as_bytes(&self) -> &[u8] { &[] }
//! }
//! ```

pub mod closed;
pub mod open;
pub mod sealed;

#[cfg(test)]
mod tests {
    use super::{closed, open, sealed};

    #[test]
    fn page_example() {
        // Ono što dobija program koji samo zove biblioteku.
        let want = "pošta: 200 din, dana: 3";
        assert_eq!(open::offer(&open::Post, 500), want);
        assert_eq!(sealed::offer(&sealed::Post, 500), want);
        assert_eq!(closed::offer(closed::Carrier::Post, 500), want);
    }

    #[test]
    fn all_agree() {
        for grams in (0..5000).step_by(7) {
            for express in [false, true] {
                let want = open::offer(&open::Courier { express }, grams);
                let courier = sealed::Courier { express };
                assert_eq!(sealed::offer(&courier, grams), want);
                let courier = closed::Carrier::Courier { express };
                assert_eq!(closed::offer(courier, grams), want);
            }
            let want = open::offer(&open::Post, grams);
            assert_eq!(sealed::offer(&sealed::Post, grams), want);
            assert_eq!(closed::offer(closed::Carrier::Post, grams), want);
        }
    }

    /// Pečat ne smeta tipu `dyn`: različiti prevoznici u jednom spisku.
    #[test]
    fn sealed_still_works_as_dyn() {
        use sealed::{Carrier, Courier, Post};
        let all: [&dyn Carrier; 2] = [&Courier { express: false }, &Post];
        let best = all.iter().min_by_key(|c| c.price(500)).unwrap();
        assert_eq!(best.name(), "pošta");
    }

    /// Tuđ tip ipak može da uđe, kroz omot koji biblioteka sama ponudi.
    #[test]
    fn closure_as_an_open_door() {
        struct Custom<F: Fn(u32) -> u32>(F);
        impl<F: Fn(u32) -> u32> open::Carrier for Custom<F> {
            fn name(&self) -> &str {
                "po meri"
            }
            fn price(&self, grams: u32) -> u32 {
                (self.0)(grams)
            }
            // Rok dodaje biblioteka, pa se korisnikov kod ne menja.
            fn days(&self) -> u32 {
                3
            }
        }
        let drone = Custom(|grams| 900 + grams);
        assert_eq!(open::offer(&drone, 100), "po meri: 1000 din, dana: 3");
    }

    /// Podrazumevano telo se prevodi i kad za tuđ tip nije tačno.
    #[test]
    fn default_body_can_lie() {
        trait Carrier {
            fn days(&self) -> u32 {
                3
            }
        }
        struct Drone;
        impl Carrier for Drone {}
        assert_eq!(Drone.days(), 3);
    }
}
