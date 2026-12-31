//! Neprozirna greška sa `kind()`: biblioteka za kursnu listu u verziji 1.1
//! čita i decimale, pa se promeni tip greške koju nosi u sebi. Doktest se
//! prevodi kao poseban paket, pa se granica biblioteke ovde stvarno vidi.
//!
//! Uz verziju 1.0 se menjačnica koja gleda u `ParseIntError` prevodi:
//!
//! ```
//! use pat_error_kind::first::public_enum::{RateError, rate};
//! use std::num::IntErrorKind;
//!
//! fn decide(table: &str, currency: &str) -> String {
//!     match rate(table, currency) {
//!         Ok(value) => value.to_string(),
//!         Err(RateError::Unknown) => "druga valuta".into(),
//!         Err(RateError::Number(e)) if *e.kind() == IntErrorKind::Empty => {
//!             "jučerašnji kurs".into()
//!         }
//!         Err(RateError::Number(_)) => "javi održavanju".into(),
//!     }
//! }
//! let table = "EUR=117, USD=, CHF=125.4";
//! let got = ["EUR", "USD", "CHF", "JPY"].map(|c| decide(table, c));
//! let want = ["117", "jučerašnji kurs", "javi održavanju", "druga valuta"];
//! assert_eq!(got, want);
//! ```
//!
//! `#[non_exhaustive]` na enumu ne pomaže: varijanta je ista, a promenjen je
//! tip u njoj.
//!
//! ```
//! use pat_error_kind::marked::{RateError, first_number};
//! use std::num::ParseIntError;
//! fn cause(error: RateError) -> Option<ParseIntError> {
//!     match error {
//!         RateError::First(e) => Some(e),
//!         _ => None,
//!     }
//! }
//! assert!(cause(first_number("x").unwrap_err()).is_some());
//! ```
//!
//! ```compile_fail,E0308
//! use pat_error_kind::marked::RateError;
//! use std::num::ParseIntError;
//! fn cause(error: RateError) -> Option<ParseIntError> {
//!     match error {
//!         RateError::Second(e) => Some(e),
//!         _ => None,
//!     }
//! }
//! ```
//!
//! Skriveno polje spolja ne može da se pročita:
//!
//! ```compile_fail,E0616
//! let error = pat_error_kind::with_kind::rate("", "EUR").unwrap_err();
//! let kind = error.kind;
//! ```
//!
//! Izabrana greška nema javan `From` iz tuđe, pa se niko na njega ne može
//! osloniti:
//!
//! ```compile_fail,E0277
//! use pat_error_kind::with_kind::RateError;
//! fn half(text: &str) -> Result<f64, RateError> {
//!     Ok(text.parse::<f64>()? / 2.0)
//! }
//! ```
//!
//! Vrsta je `#[non_exhaustive]`, pa spolja mora da postoji i grana `_`:
//!
//! ```compile_fail,E0004
//! use pat_error_kind::with_kind::ErrorKind;
//! fn retry(kind: ErrorKind) -> bool {
//!     match kind {
//!         ErrorKind::NotPublished => true,
//!         ErrorKind::UnknownCurrency | ErrorKind::Damaged => false,
//!     }
//! }
//! ```

pub mod no_kind;
pub mod public_enum;
pub mod with_kind;

/// Ista varijanta pre i posle promene tipa, na označenom enumu.
pub mod marked {
    use std::num::{ParseFloatError, ParseIntError};

    #[non_exhaustive]
    #[derive(Debug)]
    pub enum RateError {
        First(ParseIntError),
        Second(ParseFloatError),
    }

    pub fn first_number(text: &str) -> Result<u32, RateError> {
        text.parse().map_err(RateError::First)
    }
}

/// Ista tri rešenja u verziji 1.0, koja čita samo cele brojeve.
pub mod first {
    fn find<'a>(table: &'a str, currency: &str) -> Option<&'a str> {
        let mut pairs = table
            .split(',')
            .filter_map(|pair| pair.trim().split_once('='));
        let (_, value) = pairs.find(|(name, _)| *name == currency)?;
        Some(value)
    }

    pub mod public_enum {
        use std::num::ParseIntError;

        #[derive(Debug)]
        pub enum RateError {
            Unknown,
            Number(ParseIntError),
        }

        pub fn rate(table: &str, currency: &str) -> Result<f64, RateError> {
            let value = super::find(table, currency).ok_or(RateError::Unknown)?;
            value
                .parse::<u32>()
                .map(f64::from)
                .map_err(RateError::Number)
        }
    }

    pub mod no_kind {
        use std::error::Error;
        use std::num::ParseIntError;

        #[derive(Debug)]
        pub struct RateError(Option<ParseIntError>);

        impl RateError {
            pub fn source(&self) -> Option<&(dyn Error + 'static)> {
                self.0.as_ref().map(|e| e as &(dyn Error + 'static))
            }
        }

        pub fn rate(table: &str, currency: &str) -> Result<f64, RateError> {
            let value = super::find(table, currency).ok_or(RateError(None))?;
            value
                .parse::<u32>()
                .map(f64::from)
                .map_err(|e| RateError(Some(e)))
        }
    }

    pub mod with_kind {
        pub use crate::with_kind::ErrorKind;

        #[derive(Debug)]
        pub struct RateError(ErrorKind);

        impl RateError {
            pub fn kind(&self) -> ErrorKind {
                self.0
            }
        }

        pub fn rate(table: &str, currency: &str) -> Result<f64, RateError> {
            let value =
                super::find(table, currency).ok_or(RateError(ErrorKind::UnknownCurrency))?;
            if value.is_empty() {
                return Err(RateError(ErrorKind::NotPublished));
            }
            value
                .parse::<u32>()
                .map(f64::from)
                .map_err(|_| RateError(ErrorKind::Damaged))
        }
    }
}

#[cfg(test)]
mod tests {
    use super::{first, no_kind, public_enum, with_kind};
    use std::error::Error;
    use std::io;
    use std::num::{IntErrorKind, ParseFloatError, ParseIntError};

    const TABLE: &str = "EUR=117, USD=, CHF=125.4";
    const ASKED: [&str; 4] = ["EUR", "USD", "CHF", "JPY"];

    /// Menjačnica koja kroz `source` traži tip iz verzije 1.0.
    macro_rules! by_source {
        ($m:path, $table:expr, $currency:expr) => {{
            use $m as library;
            match library::rate($table, $currency) {
                Ok(value) => value.to_string(),
                Err(error) => match error.source() {
                    None => "druga valuta".to_string(),
                    Some(cause) => match cause.downcast_ref::<ParseIntError>() {
                        Some(e) if *e.kind() == IntErrorKind::Empty => {
                            "jučerašnji kurs".to_string()
                        }
                        _ => "javi održavanju".to_string(),
                    },
                },
            }
        }};
    }

    /// Menjačnica koja pita za vrstu.
    macro_rules! by_kind {
        ($m:path, $table:expr, $currency:expr) => {{
            use $m as library;
            match library::rate($table, $currency) {
                Ok(value) => value.to_string(),
                Err(error) => match error.kind() {
                    with_kind::ErrorKind::UnknownCurrency => "druga valuta",
                    with_kind::ErrorKind::NotPublished => "jučerašnji kurs",
                    with_kind::ErrorKind::Damaged => "javi održavanju",
                }
                .to_string(),
            }
        }};
    }

    #[test]
    fn page_example() {
        let old = ["117", "jučerašnji kurs", "javi održavanju", "druga valuta"];
        assert_eq!(ASKED.map(|c| by_source!(first::no_kind, TABLE, c)), old);
        assert_eq!(ASKED.map(|c| by_kind!(first::with_kind, TABLE, c)), old);

        // Isti izvorni kod uz verziju 1.1.
        let silent = ["117", "javi održavanju", "125.4", "druga valuta"];
        assert_eq!(ASKED.map(|c| by_source!(no_kind, TABLE, c)), silent);
        let good = ["117", "jučerašnji kurs", "125.4", "druga valuta"];
        assert_eq!(ASKED.map(|c| by_kind!(with_kind, TABLE, c)), good);
    }

    /// Sve tri biblioteke daju isti kurs i greše na istim mestima.
    #[test]
    fn same_rates() {
        for value in ["", "117", "125.4", "1O5", ".", "5.", ".5", "1.2.3", "007"] {
            let table = format!("USD=1, EUR={value}");
            for currency in ["EUR", "USD", "JPY"] {
                let a = public_enum::rate(&table, currency).ok();
                assert_eq!(a, no_kind::rate(&table, currency).ok());
                assert_eq!(a, with_kind::rate(&table, currency).ok());
            }
        }
    }

    /// Prazan zapis stane u istu varijantu kao i pogrešan.
    #[test]
    fn enum_hides_the_empty_case() {
        for value in ["", "1O5"] {
            let error = public_enum::rate(&format!("USD={value}"), "USD");
            assert!(matches!(error, Err(public_enum::RateError::Number(_))));
        }
    }

    /// Uzrok je sačuvan za dnevnik, sa svojom rečenicom.
    #[test]
    fn cause_is_kept() {
        let error = with_kind::rate("USD=1O5", "USD").unwrap_err();
        assert_eq!(error.to_string(), "kurs nije ispravan broj");
        let cause = error.source().unwrap();
        assert_eq!(cause.to_string(), "invalid float literal");
        // Ko baš hoće, može da pogađa tip. Obećanja za to nema.
        assert!(cause.is::<ParseFloatError>());
        assert!(
            with_kind::rate("USD=", "USD")
                .unwrap_err()
                .source()
                .is_none()
        );
    }

    /// Greška može da pređe u drugu nit, jer kutija traži Send i Sync.
    #[test]
    fn error_is_send_and_sync() {
        fn check<T: Send + Sync + 'static>() {}
        check::<with_kind::RateError>();
    }

    /// `io::Error` radi isto: vrsta za odluku, uzrok pored nje.
    #[test]
    fn io_error_has_the_same_shape() {
        let cause = "1O5".parse::<u32>().unwrap_err();
        let error = io::Error::new(io::ErrorKind::InvalidData, cause);
        assert_eq!(error.kind(), io::ErrorKind::InvalidData);
        assert!(error.get_ref().unwrap().is::<ParseIntError>());
        // Tekst je već tekst uzroka, pa ga `source` preskače.
        assert_eq!(error.to_string(), "invalid digit found in string");
        assert!(error.source().is_none());
        // Greška se može napraviti i samo od vrste, na primer u testu.
        let fake = io::Error::from(io::ErrorKind::NotFound);
        assert_eq!(fake.kind(), io::ErrorKind::NotFound);
    }
}
