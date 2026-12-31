use std::error::Error;
use std::fmt;
use std::num::ParseFloatError;

/// Zašto kursa nema. Polja su skrivena, a šta se desilo piše u tekstu.
///
/// Menjačnica, u svom paketu, napisana uz verziju 1.0:
///
/// ```
/// use pat_error_kind::no_kind::rate;
/// use std::error::Error;
/// use std::num::{IntErrorKind, ParseIntError};
///
/// fn decide(table: &str, currency: &str) -> &'static str {
///     let Err(error) = rate(table, currency) else {
///         return "kurs postoji";
///     };
///     let Some(cause) = error.source() else {
///         return "druga valuta";
///     };
///     match cause.downcast_ref::<ParseIntError>() {
///         Some(e) if *e.kind() == IntErrorKind::Empty => {
///             "jučerašnji kurs"
///         }
///         _ => "javi održavanju",
///     }
/// }
///
/// // Uz 1.0 je ovde stizalo „jučerašnji kurs“.
/// assert_eq!(decide("USD=", "USD"), "javi održavanju");
/// ```
#[derive(Debug)]
pub struct RateError {
    message: &'static str,
    // U verziji 1.0 je ovde stajao ParseIntError.
    cause: Option<ParseFloatError>,
}

impl fmt::Display for RateError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(self.message)
    }
}

impl Error for RateError {
    fn source(&self) -> Option<&(dyn Error + 'static)> {
        self.cause.as_ref().map(|e| e as &(dyn Error + 'static))
    }
}

/// Kurs valute iz liste oblika „EUR=117, CHF=125.4“.
pub fn rate(table: &str, currency: &str) -> Result<f64, RateError> {
    let (_, value) = table
        .split(',')
        .filter_map(|pair| pair.trim().split_once('='))
        .find(|(name, _)| *name == currency)
        .ok_or(RateError {
            message: "valute nema u listi",
            cause: None,
        })?;
    // Verzija 1.0 je čitala u32, pa decimale nisu prolazile.
    value.parse::<f64>().map_err(|cause| RateError {
        message: "kurs nije ispravan broj",
        cause: Some(cause),
    })
}
