/// Stanje uplate. Oznaka stoji od verzije 1.0, a 1.1 je dodala
/// `Disputed`.
///
/// Prodavnica, u svom paketu, napisana uz verziju 1.0:
///
/// ```
/// use pat_non_exhaustive::marked::{Status, parse};
///
/// fn action(status: Status) -> &'static str {
///     match status {
///         Status::Paid => "šalji",
///         Status::Pending => "čekaj",
///         Status::Refunded => "zatvori",
///         // Stanje koje u verziji 1.0 nije postojalo.
///         _ => "ručno",
///     }
/// }
///
/// assert_eq!(parse("paid").map(action), Some("šalji"));
/// assert_eq!(parse("disputed").map(action), Some("ručno"));
/// ```
#[non_exhaustive]
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Status {
    Paid,
    Pending,
    Refunded,
    Disputed,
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

/// Naziv za izveštaj. U svom paketu oznaka ne važi: grane `_` nema,
/// pa zaboravljeno stanje i dalje javlja prevodilac.
pub fn title(status: Status) -> &'static str {
    match status {
        Status::Paid => "plaćeno",
        Status::Pending => "na čekanju",
        Status::Refunded => "vraćeno",
        Status::Disputed => "osporeno",
    }
}
