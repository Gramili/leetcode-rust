//! FromStr and Display round trip: iznosi koji se upišu u fajl i vrate
//! nazad. Ispis kroz `Debug`, ispis i čitanje koji se ne slažu, i par
//! koji se slaže, sa testom u oba smera.
//!
//! Bez `Display` nema ni `to_string`:
//!
//! ```compile_fail,E0599
//! let money = pat_from_str_display::by_debug::Money { cents: 5 };
//! money.to_string();
//! ```
//!
//! `Duration` ima `Debug`, a namerno nema `Display`:
//!
//! ```compile_fail,E0277
//! println!("{}", std::time::Duration::from_secs(1));
//! ```
//!
//! `parse` ne može da vrati pozajmicu iz teksta koji čita:
//!
//! ```compile_fail
//! struct Name<'a>(&'a str);
//! impl<'a> std::str::FromStr for Name<'a> {
//!     type Err = ();
//!     fn from_str(text: &str) -> Result<Self, ()> {
//!         Ok(Name(text))
//!     }
//! }
//! ```
//!
//! `TryFrom<&'a str>` može:
//!
//! ```
//! struct Name<'a>(&'a str);
//! impl<'a> TryFrom<&'a str> for Name<'a> {
//!     type Error = ();
//!     fn try_from(text: &'a str) -> Result<Self, ()> {
//!         Ok(Name(text))
//!     }
//! }
//! assert_eq!(Name::try_from("Ana").unwrap().0, "Ana");
//! ```

pub mod by_debug;
pub mod round_trip;
pub mod uneven;

#[cfg(test)]
mod tests {
    use super::round_trip::Money;
    use super::{by_debug, round_trip, uneven};

    const CENTS: [i64; 4] = [1250, 1205, -5, 10000];

    #[test]
    fn page_example() {
        let list = CENTS.map(|cents| by_debug::Money { cents });
        let text = by_debug::save(&list);
        assert!(text.starts_with("Money { cents: 1250 }\n"));
        assert_eq!(by_debug::load(&text), list.map(Some));

        let text = uneven::save(&CENTS.map(|cents| uneven::Money { cents }));
        assert_eq!(text, "12.50\n12.5\n0.-5\n100.0\n");
        let back: Vec<_> = uneven::load(&text)
            .into_iter()
            .map(|r| r.map(|m| m.cents))
            .collect();
        let bad = Err(uneven::ParseMoneyError);
        assert_eq!(back, [Ok(1250), Ok(1250), bad, Ok(10000)]);

        let list = CENTS.map(|cents| Money { cents });
        let text = round_trip::save(&list);
        assert_eq!(text, "12.50\n12.05\n-0.05\n100.00\n");
        assert_eq!(round_trip::load(&text), list.map(Ok));
    }

    /// Novo ime polja: stari fajl se više ne čita.
    #[test]
    fn renamed_field_breaks_the_debug_file() {
        #[derive(Debug)]
        #[allow(dead_code)]
        struct Money {
            minor: i64,
        }
        let line = format!("{:?}", Money { minor: 1205 });
        assert_eq!(line, "Money { minor: 1205 }");
        assert_eq!(by_debug::load(&line), [None]);
        // I uredniji ispis istog tipa je drugi format.
        let line = format!("{:#?}", by_debug::Money { cents: 1205 });
        assert_eq!(by_debug::load(&line), [None, None, None]);
    }

    fn cents_to_try() -> impl Iterator<Item = i64> {
        let edges = [i64::MIN, i64::MIN + 1, i64::MAX - 1, i64::MAX];
        // Ponovljiv niz koji pokriva sve veličine brojeva.
        let mut state = 1u64;
        let wide = (0..20_000).map(move |i| {
            state = state.wrapping_mul(6364136223846793005).wrapping_add(1);
            state as i64 >> (i % 64)
        });
        (-100_000..=100_000).chain(edges).chain(wide)
    }

    /// Prvi smer: vrednost, tekst, ista vrednost.
    #[test]
    fn value_to_text_and_back() {
        for cents in cents_to_try() {
            let money = Money { cents };
            assert_eq!(money.to_string().parse(), Ok(money));
        }
    }

    /// Drugi smer: tekst se sme ulepšati, ali samo jednom.
    #[test]
    fn text_to_value_and_back() {
        for (text, neat) in [
            ("12.05", "12.05"),
            ("12.5", "12.50"),
            ("12", "12.00"),
            ("007.10", "7.10"),
            ("-0", "0.00"),
            ("-0.05", "-0.05"),
        ] {
            let once = text.parse::<Money>().unwrap().to_string();
            assert_eq!(once, neat);
            assert_eq!(once.parse::<Money>().unwrap().to_string(), once);
        }
        for text in [
            "", ".", "-", "12.", ".5", "1.234", "12,05", "+5", "1.+5", "--5", " 5", "5 ",
        ] {
            assert!(text.parse::<Money>().is_err(), "{text:?}");
        }
        // Za jednu paru preko granice.
        assert!("92233720368547758.08".parse::<Money>().is_err());
        assert!("-92233720368547758.08".parse::<Money>().is_ok());
        assert!("99999999999999999999".parse::<Money>().is_err());
    }

    /// Koliko iznosa od 0 do 9999 para promeni neusaglašen par.
    #[test]
    fn how_often_the_uneven_pair_lies() {
        let back = |cents| uneven::Money { cents }.to_string().parse::<uneven::Money>();
        let wrong = (0..10_000).filter(|&c| back(c) != Ok(uneven::Money { cents: c }));
        assert_eq!(wrong.count(), 900);
        // Sve te greške su tihe: čitanje je uspelo.
        assert!((0..10_000).all(|c| back(c).is_ok()));
        // Negativan iznos sa parama se ne pročita nikad.
        assert!((1..10_000).all(|c| back(-c).is_ok() == (c % 100 == 0)));
        // A ručno napisan se pročita pogrešno.
        let typed = "-12.05".parse::<uneven::Money>().unwrap();
        assert_eq!(typed.cents, -1195);
    }

    #[test]
    fn width_is_respected() {
        let show = |cents| format!("[{:>8}]", Money { cents });
        assert_eq!(show(1205), "[   12.05]");
        assert_eq!(show(-5), "[   -0.05]");
        // `write!` širinu prećuti.
        let plain = uneven::Money { cents: 1250 };
        assert_eq!(format!("[{plain:>8}]"), "[12.50]");
    }

    /// Standardni tipovi čiji se ispis čita nazad.
    #[test]
    fn std_round_trips() {
        use std::net::IpAddr;
        for x in [0.1 + 0.2, 1.0 / 3.0, 1e300, 5e-324, -0.0] {
            let back: f64 = x.to_string().parse().unwrap();
            assert_eq!(back.to_bits(), f64::to_bits(x));
        }
        let ip: IpAddr = "0:0::1".parse().unwrap();
        assert_eq!(ip.to_string(), "::1");
        assert_eq!(ip.to_string().parse(), Ok(ip));
        assert_eq!(true.to_string().parse(), Ok(true));
        // Kod teksta `Debug` dodaje navodnike i kose crte.
        assert_eq!(format!("{:?}", "a\n"), r#""a\n""#);
    }
}
