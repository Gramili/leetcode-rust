use std::error::Error;
use std::fmt;
use std::num::ParseFloatError;

/// Zašto kursa nema. Sve je javno, i ono što je pozajmljeno.
///
/// Menjačnica, u svom paketu, napisana uz verziju 1.0:
///
/// ```compile_fail,E0599
/// use pat_error_kind::public_enum::{RateError, rate};
/// use std::num::IntErrorKind;
///
/// fn decide(table: &str, currency: &str) -> String {
///     match rate(table, currency) {
///         Ok(value) => value.to_string(),
///         Err(RateError::Unknown) => "druga valuta".into(),
///         Err(RateError::Number(e))
///             if *e.kind() == IntErrorKind::Empty =>
///         {
///             "jučerašnji kurs".into()
///         }
///         Err(RateError::Number(_)) => "javi održavanju".into(),
///     }
/// }
/// ```
#[derive(Debug)]
pub enum RateError {
    Unknown,
    // U verziji 1.0 je ovde stajao ParseIntError.
    Number(ParseFloatError),
}

impl fmt::Display for RateError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(match self {
            Self::Unknown => "valute nema u listi",
            Self::Number(_) => "kurs nije ispravan broj",
        })
    }
}

impl Error for RateError {
    fn source(&self) -> Option<&(dyn Error + 'static)> {
        match self {
            Self::Unknown => None,
            Self::Number(cause) => Some(cause),
        }
    }
}

/// Kurs valute iz liste oblika „EUR=117, CHF=125.4“.
pub fn rate(table: &str, currency: &str) -> Result<f64, RateError> {
    let (_, value) = table
        .split(',')
        .filter_map(|pair| pair.trim().split_once('='))
        .find(|(name, _)| *name == currency)
        .ok_or(RateError::Unknown)?;
    // Verzija 1.0 je čitala u32, pa decimale nisu prolazile.
    value.parse::<f64>().map_err(RateError::Number)
}
