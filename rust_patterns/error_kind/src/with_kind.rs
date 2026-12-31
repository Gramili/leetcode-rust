use std::error::Error;
use std::fmt;

/// Po jedna vrsta za svaku odluku koju pozivalac može da donese.
#[non_exhaustive]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ErrorKind {
    UnknownCurrency,
    NotPublished,
    Damaged,
}

/// Zašto kursa nema. Oba polja su skrivena, a vrsta se pita.
///
/// Menjačnica, u svom paketu, napisana uz verziju 1.0:
///
/// ```
/// use pat_error_kind::with_kind::{ErrorKind, rate};
///
/// fn decide(table: &str, currency: &str) -> String {
///     match rate(table, currency) {
///         Ok(value) => value.to_string(),
///         Err(error) => match error.kind() {
///             ErrorKind::UnknownCurrency => "druga valuta",
///             ErrorKind::NotPublished => "jučerašnji kurs",
///             // Oštećen zapis, i svaka buduća vrsta.
///             _ => "javi održavanju",
///         }
///         .into(),
///     }
/// }
///
/// assert_eq!(decide("USD=", "USD"), "jučerašnji kurs");
/// assert_eq!(decide("CHF=125.4", "CHF"), "125.4");
/// ```
#[derive(Debug)]
pub struct RateError {
    kind: ErrorKind,
    // Čiji je uzrok ne piše ni u jednom javnom potpisu.
    cause: Option<Box<dyn Error + Send + Sync>>,
}

impl RateError {
    pub fn kind(&self) -> ErrorKind {
        self.kind
    }
}

impl fmt::Display for RateError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(match self.kind {
            ErrorKind::UnknownCurrency => "valute nema u listi",
            ErrorKind::NotPublished => "kurs još nije objavljen",
            ErrorKind::Damaged => "kurs nije ispravan broj",
        })
    }
}

impl Error for RateError {
    /// Za dnevnik. Tip uzroka nije obećan i sme da se promeni.
    fn source(&self) -> Option<&(dyn Error + 'static)> {
        self.cause.as_deref().map(|e| e as &(dyn Error + 'static))
    }
}

/// Kurs valute iz liste oblika „EUR=117, CHF=125.4“.
pub fn rate(table: &str, currency: &str) -> Result<f64, RateError> {
    let plain = |kind| RateError { kind, cause: None };
    let (_, value) = table
        .split(',')
        .filter_map(|pair| pair.trim().split_once('='))
        .find(|(name, _)| *name == currency)
        .ok_or_else(|| plain(ErrorKind::UnknownCurrency))?;
    // Prazno polje prepoznaje biblioteka, a ne onaj ko je zove.
    if value.is_empty() {
        return Err(plain(ErrorKind::NotPublished));
    }
    // Verzija 1.0 je čitala u32, a vrsta greške je bila ista.
    value.parse::<f64>().map_err(|cause| RateError {
        kind: ErrorKind::Damaged,
        cause: Some(Box::new(cause)),
    })
}
