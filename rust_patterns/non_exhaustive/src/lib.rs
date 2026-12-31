//! `#[non_exhaustive]`: biblioteka o uplatama dodaje stanje, a prodavnica u
//! drugom paketu ne sme da pukne. Doktest se prevodi kao poseban paket, pa
//! se granica ovde stvarno vidi; testovi u ovom fajlu su sa njene unutrašnje
//! strane.
//!
//! Uz verziju 1.0 su tri grane bile dovoljne:
//!
//! ```
//! use pat_non_exhaustive::first::Status;
//! fn action(status: Status) -> &'static str {
//!     match status {
//!         Status::Paid => "šalji",
//!         Status::Pending => "čekaj",
//!         Status::Refunded => "zatvori",
//!     }
//! }
//! assert_eq!(action(Status::Pending), "čekaj");
//! ```
//!
//! Uz oznaku nisu dovoljne ni kad su navedene sve koje postoje:
//!
//! ```compile_fail,E0004
//! use pat_non_exhaustive::first::Marked;
//! fn action(status: Marked) -> &'static str {
//!     match status {
//!         Marked::Paid => "šalji",
//!         Marked::Pending => "čekaj",
//!         Marked::Refunded => "zatvori",
//!     }
//! }
//! ```
//!
//! Isto i sa enumom iz standardne biblioteke:
//!
//! ```compile_fail,E0004
//! use std::num::IntErrorKind::{self, *};
//! fn text(kind: &IntErrorKind) -> &'static str {
//!     match kind {
//!         Empty | InvalidDigit | Zero => "nije broj",
//!         PosOverflow | NegOverflow => "ne staje",
//!     }
//! }
//! ```
//!
//! Vrednost označenog enuma sme da se napravi spolja:
//!
//! ```
//! use pat_non_exhaustive::marked::{Status, title};
//! assert_eq!(title(Status::Disputed), "osporeno");
//! ```
//!
//! Oznaka na varijanti: obrazac traži `..`, a spolja se ne pravi:
//!
//! ```compile_fail,E0638
//! use pat_non_exhaustive::Event;
//! fn code(event: Event) -> u16 {
//!     match event {
//!         Event::Failed { code } => code,
//!         Event::Done => 0,
//!     }
//! }
//! ```
//!
//! ```compile_fail,E0639
//! let event = pat_non_exhaustive::Event::Failed { code: 51 };
//! ```
//!
//! ```
//! use pat_non_exhaustive::{Event, failed};
//! fn code(event: Event) -> u16 {
//!     match event {
//!         Event::Failed { code, .. } => code,
//!         Event::Done => 0,
//!     }
//! }
//! assert_eq!(code(failed(51)), 51);
//! assert_eq!(code(Event::Done), 0);
//! ```

pub mod asked;
pub mod marked;
pub mod open;

/// Stanja iz verzije 1.0, bez oznake i sa njom.
pub mod first {
    #[derive(Clone, Copy, Debug, PartialEq)]
    pub enum Status {
        Paid,
        Pending,
        Refunded,
    }

    #[non_exhaustive]
    #[derive(Clone, Copy, Debug, PartialEq)]
    pub enum Marked {
        Paid,
        Pending,
        Refunded,
    }
}

/// Oznaka na jednoj varijanti: ona sme da dobije nova polja, a spisak
/// varijanti je zatvoren.
pub enum Event {
    #[non_exhaustive]
    Failed {
        code: u16,
    },
    Done,
}

/// Jedini način da se `Failed` napravi iz drugog paketa.
pub fn failed(code: u16) -> Event {
    Event::Failed { code }
}

#[cfg(test)]
mod tests {
    use super::{asked, marked, open};

    const CODES: [&str; 4] = ["paid", "pending", "refunded", "disputed"];

    #[test]
    fn page_example() {
        let ships = CODES.map(|code| asked::parse(code).map(|s| s.ships()));
        assert_eq!(ships, [Some(true), Some(false), Some(false), Some(false)]);
        let titles = CODES.map(|code| marked::parse(code).map(marked::title));
        let want = ["plaćeno", "na čekanju", "vraćeno", "osporeno"];
        assert_eq!(titles, want.map(Some));
    }

    /// Nepoznata oznaka iz banke je greška u podacima, a ne novo stanje.
    #[test]
    fn unknown_code_is_not_a_state() {
        for code in ["", "Paid", "lost"] {
            assert_eq!(open::parse(code), None);
            assert_eq!(marked::parse(code), None);
            assert_eq!(asked::parse(code), None);
        }
        assert_eq!(open::parse("disputed"), Some(open::Status::Disputed));
    }

    /// Oznaka ne menja veličinu: sva tri enuma su jedan bajt.
    #[test]
    fn mark_costs_no_memory() {
        assert_eq!(size_of::<open::Status>(), 1);
        assert_eq!(size_of::<marked::Status>(), 1);
        assert_eq!(size_of::<super::first::Marked>(), 1);
    }
}
