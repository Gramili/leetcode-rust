/// Stanje uplate. Verzija 1.1 je dodala `Disputed`.
///
/// Prodavnica, u svom paketu, ne nabraja stanja:
///
/// ```
/// use pat_non_exhaustive::asked::{Status, parse};
///
/// fn action(status: Status) -> &'static str {
///     if status.ships() { "šalji" } else { "zadrži" }
/// }
///
/// assert_eq!(parse("paid").map(action), Some("šalji"));
/// assert_eq!(parse("disputed").map(action), Some("zadrži"));
/// ```
#[non_exhaustive]
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Status {
    Paid,
    Pending,
    Refunded,
    Disputed,
}

impl Status {
    /// Sme li roba da krene. Odgovor daje onaj ko dodaje stanje.
    pub fn ships(self) -> bool {
        match self {
            Status::Paid => true,
            Status::Pending | Status::Refunded => false,
            // Banka još može da vrati novac kupcu.
            Status::Disputed => false,
        }
    }
}

/// Oznaka koju šalje banka; nepoznata nije stanje.
pub fn parse(code: &str) -> Option<Status> {
    match code {
        "paid" => Some(Status::Paid),
        "pending" => Some(Status::Pending),
        "refunded" => Some(Status::Refunded),
        "disputed" => Some(Status::Disputed),
        _ => None,
    }
}
