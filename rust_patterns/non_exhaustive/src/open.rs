/// Stanje uplate. Verzija 1.1 je dodala `Disputed`.
///
/// Prodavnica, u svom paketu, napisana uz verziju 1.0:
///
/// ```compile_fail,E0004
/// use pat_non_exhaustive::open::Status;
///
/// fn action(status: Status) -> &'static str {
///     match status {
///         Status::Paid => "šalji",
///         Status::Pending => "čekaj",
///         Status::Refunded => "zatvori",
///     }
/// }
/// ```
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
