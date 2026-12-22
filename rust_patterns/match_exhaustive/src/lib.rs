//! Exhaustive match instead of wildcard: povraćaj novca po stanju
//! porudžbine. Stanje kao tekst, kao enum sa granom `_`, i potpun match.
//!
//! Bez grane za `Returned` potpun match se ne prevodi:
//!
//! ```compile_fail,E0004
//! enum State { Paid, Placed, Returned }
//! fn refund(state: State, amount: u32) -> u32 {
//!     match state {
//!         State::Paid => amount,
//!         State::Placed => 0,
//!     }
//! }
//! ```

pub mod exhaustive;
pub mod text;
pub mod wildcard;

#[cfg(test)]
mod tests {
    use super::{exhaustive, text, wildcard};

    const ORDERS: [(&str, u32); 4] = [
        ("paid", 1200),
        ("returned", 900),
        ("shipped", 400),
        ("payed", 500),
    ];

    /// Tekst prećuti grešku u kucanju, `_` prećuti novo stanje.
    #[test]
    fn page_example() {
        assert_eq!(text::total(&ORDERS), 2100);
        assert_eq!(wildcard::total(&ORDERS), (1200, vec!["payed"]));
        assert_eq!(exhaustive::total(&ORDERS), (2100, vec!["payed"]));
    }

    /// Enum verzije se razlikuju tačno na jednom stanju, dodatom kasnije.
    #[test]
    fn only_the_new_state_differs() {
        for name in ["placed", "paid", "shipped", "cancelled", "returned"] {
            let old = wildcard::total(&[(name, 10)]).0;
            let new = exhaustive::total(&[(name, 10)]).0;
            assert_eq!(old != new, name == "returned", "{name}");
            assert_eq!(new, text::refund(name, 10), "{name}");
        }
    }

    #[test]
    fn empty() {
        assert_eq!(exhaustive::total(&[]), (0, vec![]));
    }
}
