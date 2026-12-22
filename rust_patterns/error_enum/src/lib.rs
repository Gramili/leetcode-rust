//! Error enum instead of String errors: naplata koja na svaku grešku reaguje
//! drugačije. Greška kao tekst, kao `Box<dyn Error>` i kao enum sa `From`.
//!
//! Bez `From` upitnik ne zna kako da pretvori grešku:
//!
//! ```compile_fail,E0277
//! #[derive(Debug)]
//! enum PayError {
//!     Amount(std::num::ParseIntError),
//! }
//! fn pay(amount: &str) -> Result<u32, PayError> {
//!     Ok(amount.parse::<u32>()?)
//! }
//! ```
//!
//! Ni u `String` je ne pretvara sam:
//!
//! ```compile_fail,E0277
//! fn pay(amount: &str) -> Result<u32, String> {
//!     Ok(amount.parse::<u32>()?)
//! }
//! ```
//!
//! `String` nije greška u smislu biblioteke, pa nema ni `source`:
//!
//! ```compile_fail,E0277
//! let text = String::from("vreme je isteklo");
//! let error: &dyn std::error::Error = &text;
//! ```
//!
//! Izostavljena varijanta se ne prevodi:
//!
//! ```compile_fail,E0004
//! use pat_error_enum::as_enum::BankError;
//! fn again(error: &BankError) -> bool {
//!     match error {
//!         BankError::Timeout => true,
//!         BankError::CardExpired => false,
//!     }
//! }
//! ```
//!
//! Jedna vrsta greške ne može da ima dva značenja kroz `From`:
//!
//! ```compile_fail,E0119
//! use std::num::ParseIntError;
//! enum PayError {
//!     Amount(ParseIntError),
//!     Account(ParseIntError),
//! }
//! impl From<ParseIntError> for PayError {
//!     fn from(error: ParseIntError) -> Self {
//!         Self::Amount(error)
//!     }
//! }
//! impl From<ParseIntError> for PayError {
//!     fn from(error: ParseIntError) -> Self {
//!         Self::Account(error)
//!     }
//! }
//! ```
//!
//! `IntErrorKind` je `#[non_exhaustive]`, pa su i sve navedene varijante
//! malo: van biblioteke mora da postoji i grana `_`.
//!
//! ```compile_fail,E0004
//! use std::num::IntErrorKind;
//! fn say(kind: &IntErrorKind) -> &'static str {
//!     match kind {
//!         IntErrorKind::Empty => "prazno",
//!         IntErrorKind::InvalidDigit => "nije cifra",
//!         IntErrorKind::PosOverflow => "preveliko",
//!         IntErrorKind::NegOverflow => "premalo",
//!         IntErrorKind::Zero => "nula",
//!     }
//! }
//! ```
//!
//! Isto to, sa granom `_`, prolazi:
//!
//! ```
//! use std::num::IntErrorKind;
//! fn say(kind: &IntErrorKind) -> &'static str {
//!     match kind {
//!         IntErrorKind::Empty => "prazno",
//!         IntErrorKind::InvalidDigit => "nije cifra",
//!         IntErrorKind::PosOverflow => "preveliko",
//!         IntErrorKind::NegOverflow => "premalo",
//!         IntErrorKind::Zero => "nula",
//!         _ => "nešto novo",
//!     }
//! }
//! assert_eq!(say("12O".parse::<u32>().unwrap_err().kind()), "nije cifra");
//! ```

pub mod as_box;
pub mod as_enum;
pub mod as_string;

#[cfg(test)]
mod tests {
    use super::as_enum::{BankError, PayError};
    use super::{as_box, as_enum, as_string};
    use std::error::Error;
    use std::fmt;

    const AMOUNTS: [&str; 4] = ["120", "12O", "90", "60"];

    /// Ishod svih uplata i broj poziva banci, isto za svako rešenje.
    macro_rules! run {
        ($m:ident, $late:expr, $payments:expr) => {{
            let mut bank = $m::Bank {
                late: $late,
                calls: 0,
            };
            let mut out = Vec::new();
            for &(amount, card) in $payments {
                let card = match card {
                    0 => $m::Card::Valid,
                    1 => $m::Card::Expired,
                    _ => $m::Card::Stolen,
                };
                out.push(format!("{:?}", $m::settle(&mut bank, amount, card)));
            }
            (out, bank.calls)
        }};
    }

    const PAGE: [(&str, u8); 4] = [("120", 0), ("12O", 0), ("90", 1), ("60", 2)];

    #[test]
    fn page_example() {
        let good = ["Paid(120)", "FixAmount", "OtherCard", "Refused"];
        let good = (good.map(String::from).to_vec(), 4);
        assert_eq!(run!(as_enum, 1, &PAGE), good);
        assert_eq!(run!(as_box, 1, &PAGE), good);
        // Tekst: istekla kartica se proba tri puta, pa se odloži.
        let bad = ["Paid(120)", "FixAmount", "Later", "Refused"];
        let bad = (bad.map(String::from).to_vec(), 6);
        assert_eq!(run!(as_string, 1, &PAGE), bad);
    }

    /// Kutija i enum se slažu uvek, a tekst dok nema istekle kartice.
    #[test]
    fn all_short_lists() {
        for late in 0..5 {
            for code in 0..(12 * 12) {
                let one = |c: usize| (AMOUNTS[c % 4], (c / 4) as u8);
                let list = [one(code % 12), one(code / 12)];
                let typed = run!(as_enum, late, &list);
                assert_eq!(run!(as_box, late, &list), typed);
                let expired = list.iter().any(|&(a, c)| c == 1 && a != "12O");
                if !expired {
                    assert_eq!(run!(as_string, late, &list), typed);
                }
            }
        }
    }

    #[test]
    fn gives_up_after_three_timeouts() {
        let expected = (vec!["Later".to_string()], 3);
        assert_eq!(run!(as_enum, 9, &[("5", 0)]), expected);
    }

    fn chain(error: &dyn Error) -> Vec<String> {
        std::iter::successors(Some(error), |&e| e.source())
            .map(|e| e.to_string())
            .collect()
    }

    /// Svaki sloj kaže svoju rečenicu, a uzrok se ne ponavlja.
    #[test]
    fn source_gives_the_whole_chain() {
        let bank = PayError::from(BankError::Timeout);
        assert_eq!(chain(&bank), ["banka nije naplatila", "vreme je isteklo"]);
        let amount = PayError::from("12O".parse::<u32>().unwrap_err());
        assert_eq!(
            chain(&amount),
            ["iznos nije broj", "invalid digit found in string"]
        );
    }

    /// Sloj koji doda svoju rečenicu oko greške.
    #[derive(Debug)]
    struct Context(String, Box<dyn Error>);

    impl fmt::Display for Context {
        fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
            f.write_str(&self.0)
        }
    }

    impl Error for Context {
        fn source(&self) -> Option<&(dyn Error + 'static)> {
            Some(self.1.as_ref())
        }
    }

    /// Omotana greška više nije BankError; nalazi se tek kroz `source`.
    #[test]
    fn wrapping_hides_the_type_from_downcast() {
        let inner: Box<dyn Error> = Box::new(BankError::Timeout);
        assert!(inner.is::<BankError>());
        let outer: Box<dyn Error> = Box::new(Context("uplata 17".into(), inner));
        assert!(!outer.is::<BankError>());
        let found = std::iter::successors(Some(outer.as_ref()), |&e| e.source())
            .find_map(|e| e.downcast_ref::<BankError>());
        assert_eq!(found, Some(&BankError::Timeout));
    }

    /// `?` pravi kutiju i od običnog teksta, ali se u njoj ne vidi vrsta.
    #[test]
    fn text_in_a_box_has_no_kind() {
        let boxed: Box<dyn Error> = "vreme je isteklo".into();
        assert!(!boxed.is::<BankError>());
        assert_eq!(boxed.to_string(), "vreme je isteklo");
    }

    /// Ista vrsta uzroka, dva značenja: `map_err` bira varijantu na licu mesta.
    #[test]
    fn map_err_picks_the_variant() {
        use std::num::ParseIntError;
        #[derive(Debug, PartialEq)]
        enum Wrong {
            Amount(ParseIntError),
            Account(ParseIntError),
        }
        fn read(amount: &str, account: &str) -> Result<(u32, u32), Wrong> {
            let amount = amount.parse().map_err(Wrong::Amount)?;
            let account = account.parse().map_err(Wrong::Account)?;
            Ok((amount, account))
        }
        assert_eq!(read("5", "7"), Ok((5, 7)));
        assert!(matches!(read("x", "7"), Err(Wrong::Amount(_))));
        assert!(matches!(read("5", "x"), Err(Wrong::Account(_))));
    }
}
