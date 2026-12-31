//! Operator traits only when obvious: računi u dinarima i evrima. `+` koji
//! prećuti valutu, metoda koja kaže da zbira nema, i `+` samo za dinare.
//!
//! Dinari i evri se ne sabiraju, a za evre `+` ovde i ne postoji:
//!
//! ```compile_fail,E0308
//! use pat_operator_traits::typed::{Eur, Rsd};
//! let sum = Rsd(1200) + Eur(15);
//! ```
//!
//! ```compile_fail,E0369
//! use pat_operator_traits::typed::Eur;
//! let sum = Eur(15) + Eur(20);
//! ```
//!
//! Ista podela u standardnoj biblioteci: trenutak i trajanje daju
//! trenutak, dva trenutka nemaju zbir, a obrnut red ne postoji.
//!
//! ```
//! use std::time::{Duration, Instant};
//! let start = Instant::now();
//! let later: Instant = start + Duration::from_secs(5);
//! let passed: Duration = later - start;
//! assert_eq!(passed, Duration::from_secs(5));
//! ```
//!
//! ```compile_fail,E0308
//! use std::time::Instant;
//! let sum = Instant::now() + Instant::now();
//! ```
//!
//! ```compile_fail,E0308
//! use std::time::{Duration, Instant};
//! let later = Duration::from_secs(5) + Instant::now();
//! ```
//!
//! Tekst: levo mora da bude `String`.
//!
//! ```compile_fail,E0369
//! let text = "a" + String::from("b");
//! ```

pub mod any_money;
pub mod checked;
pub mod typed;

#[cfg(test)]
mod tests {
    use super::{any_money, checked, typed};
    use typed::{Eur, Price, Rsd};

    /// Isti računi za sva tri rešenja: iznos, i da li je u evrima.
    type Row = (i64, bool);

    fn any(rows: &[Row]) -> Option<(i64, bool)> {
        use any_money::{Currency, Money, total};
        let prices: Vec<Money> = rows
            .iter()
            .map(|&(amount, eur)| Money {
                amount,
                currency: if eur { Currency::Eur } else { Currency::Rsd },
            })
            .collect();
        total(&prices).map(|m| (m.amount, m.currency == Currency::Eur))
    }

    fn check(rows: &[Row]) -> Result<i64, usize> {
        use checked::{Currency, Money, total};
        let prices: Vec<Money> = rows
            .iter()
            .map(|&(amount, eur)| Money {
                amount,
                currency: if eur { Currency::Eur } else { Currency::Rsd },
            })
            .collect();
        total(&prices).map(|m| m.amount)
    }

    fn typed(rows: &[Row], rate: i64) -> i64 {
        let prices: Vec<Price> = rows
            .iter()
            .map(|&(amount, eur)| match eur {
                true => Price::Eur(Eur(amount)),
                false => Price::Rsd(Rsd(amount)),
            })
            .collect();
        typed::total(&prices, rate).0
    }

    #[test]
    fn page_example() {
        let rows = [(1200, false), (800, false), (15, true)];
        assert_eq!(any(&rows), Some((2015, false)));
        assert_eq!(check(&rows), Err(3));
        assert_eq!(typed(&rows, 117), 3755);
        // Obrnut red: isti broj, druga valuta.
        let rows = [(15, true), (800, false), (1200, false)];
        assert_eq!(any(&rows), Some((2015, true)));
        assert_eq!(check(&rows), Err(1));
        assert_eq!(typed(&rows, 117), 3755);
    }

    #[test]
    fn edges() {
        assert_eq!(any(&[]), None);
        assert_eq!(check(&[]), Ok(0));
        assert_eq!(typed(&[], 117), 0);
        // Same valute: tada i prvo rešenje kaže istinu.
        assert_eq!(any(&[(15, true), (20, true)]), Some((35, true)));
        assert_eq!(check(&[(15, true)]), Err(1));
        // Prekoračenje je kod checked_add isti odgovor, „nema zbira“.
        assert_eq!(check(&[(i64::MAX, false), (1, false)]), Err(2));
    }

    /// Samo dinari: sva tri isto. Mešano: tipovi daju isti zbir u svakom
    /// redosledu, a prvo rešenje menja valutu.
    #[test]
    fn order_of_operands() {
        let all: Vec<Row> = vec![(1200, false), (15, true), (800, false), (3, true)];
        for mask in 1u32..16 {
            let rows: Vec<Row> = (0..4)
                .filter(|i| mask >> i & 1 == 1)
                .map(|i| all[i])
                .collect();
            let back: Vec<Row> = rows.iter().rev().copied().collect();
            assert_eq!(typed(&rows, 117), typed(&back, 117));
            if rows.iter().all(|r| !r.1) {
                assert_eq!(any(&rows), Some((typed(&rows, 117), false)));
                assert_eq!(check(&rows), Ok(typed(&rows, 117)));
            } else {
                assert!(check(&rows).is_err());
            }
            let same_ends = rows[0].1 == back[0].1;
            assert_eq!(any(&rows) == any(&back), same_ends);
        }
    }

    /// Slika iz „Dublje“: `+` za podešavanja. Grupisanje ne menja ishod,
    /// a zamena mesta menja.
    #[test]
    fn plus_for_settings() {
        use std::ops::Add;
        #[derive(Clone, Copy, Debug, PartialEq)]
        struct Settings {
            timeout: Option<u32>,
            retries: Option<u32>,
        }
        impl Settings {
            fn overridden_by(self, over: Settings) -> Settings {
                Settings {
                    timeout: over.timeout.or(self.timeout),
                    retries: over.retries.or(self.retries),
                }
            }
        }
        impl Add for Settings {
            type Output = Settings;
            fn add(self, over: Settings) -> Settings {
                self.overridden_by(over)
            }
        }
        let make = |timeout, retries| Settings { timeout, retries };
        let defaults = make(Some(30), Some(3));
        let file = make(Some(10), None);
        assert_eq!(defaults + file, make(Some(10), Some(3)));
        assert_eq!(file + defaults, make(Some(30), Some(3)));
        assert_eq!(defaults.overridden_by(file), defaults + file);
        let line = make(None, Some(9));
        assert_eq!((defaults + file) + line, defaults + (file + line));
    }

    /// Kako to radi std: tekst se nadovezuje, a trajanje ima obe metode.
    #[test]
    fn standard_library() {
        use std::time::Duration;
        let text = String::from("a") + "b";
        assert_eq!(text, "ab");
        assert_ne!(text, String::from("b") + "a");
        let second = Duration::from_secs(1);
        assert_eq!(second + second, Duration::from_secs(2));
        assert_eq!(Duration::MAX.checked_add(second), None);
        assert!(std::panic::catch_unwind(|| Duration::MAX + second).is_err());
    }
}
