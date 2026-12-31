//! From for errors instead of map_err: porudžbina kod koje se broj čita na dva
//! mesta, a magacin pita na dva mesta. `map_err` svuda, `From` svuda, i
//! podela po tome da li tip greške određuje njeno značenje.
//!
//! Bez `From` upitnik staje, i to je ovde korist: nov broj u porudžbini
//! se ne prevodi dok mu se ne izabere varijanta.
//!
//! ```compile_fail,E0277
//! use pat_from_errors::by_meaning::OrderError;
//! fn floor(text: &str) -> Result<u32, OrderError> {
//!     Ok(text.parse::<u32>()?)
//! }
//! ```
//!
//! Sa `From` za svaki broj isti red prolazi, i javi pogrešno polje:
//!
//! ```
//! use pat_from_errors::from_everywhere::OrderError;
//! fn floor(text: &str) -> Result<u32, OrderError> {
//!     Ok(text.parse::<u32>()?)
//! }
//! assert!(matches!(floor("x"), Err(OrderError::Quantity(_))));
//! ```
//!
//! Upitnik pravi samo jedan korak. `A` ume u `B`, `B` ume u `C`, ali `A`
//! ne ume u `C`:
//!
//! ```compile_fail,E0277
//! struct A;
//! struct B;
//! struct C;
//! impl From<A> for B {
//!     fn from(_: A) -> B { B }
//! }
//! impl From<B> for C {
//!     fn from(_: B) -> C { C }
//! }
//! fn low() -> Result<(), A> { Err(A) }
//! fn high() -> Result<(), C> {
//!     low()?;
//!     Ok(())
//! }
//! ```
//!
//! Sa slojem između, svaki upitnik pravi svoj korak:
//!
//! ```
//! struct A;
//! struct B;
//! struct C;
//! impl From<A> for B {
//!     fn from(_: A) -> B { B }
//! }
//! impl From<B> for C {
//!     fn from(_: B) -> C { C }
//! }
//! fn low() -> Result<(), A> { Err(A) }
//! fn middle() -> Result<(), B> { Ok(low()?) }
//! fn high() -> Result<(), C> { Ok(middle()?) }
//! assert!(high().is_err());
//! ```
//!
//! Poslednji izraz bez upitnika se ne pretvara, iako `From` postoji:
//!
//! ```compile_fail,E0308
//! use pat_from_errors::by_meaning::{OrderError, Stock};
//! fn cancel(stock: &mut Stock) -> Result<(), OrderError> {
//!     stock.take("sveska", 1)
//! }
//! ```
//!
//! Tri ispravna oblika:
//!
//! ```
//! use pat_from_errors::by_meaning::{OrderError, Stock};
//! fn a(stock: &mut Stock) -> Result<(), OrderError> {
//!     stock.take("sveska", 1)?;
//!     Ok(())
//! }
//! fn b(stock: &mut Stock) -> Result<(), OrderError> {
//!     Ok(stock.take("sveska", 1)?)
//! }
//! fn c(stock: &mut Stock) -> Result<(), OrderError> {
//!     stock.take("sveska", 1).map_err(OrderError::from)
//! }
//! let mut stock = Stock { items: Default::default() };
//! assert_eq!(a(&mut stock), b(&mut stock));
//! assert_eq!(b(&mut stock), c(&mut stock));
//! ```
//!
//! U zatvorenju upitnik ne zna u šta da pretvori, dok se tip ne napiše:
//!
//! ```compile_fail,E0282
//! let read = |text: &str| {
//!     let n: u32 = text.parse()?;
//!     Ok(n + 1)
//! };
//! ```
//!
//! ```
//! let read = |text: &str| -> Result<u32, std::num::ParseIntError> {
//!     let n: u32 = text.parse()?;
//!     Ok(n + 1)
//! };
//! assert_eq!(read("4"), Ok(5));
//! ```
//!
//! Između dva tuđa tipa `From` ne može da se napiše:
//!
//! ```compile_fail,E0117
//! impl From<std::num::ParseIntError> for String {
//!     fn from(error: std::num::ParseIntError) -> String {
//!         error.to_string()
//!     }
//! }
//! ```

pub mod by_meaning;
pub mod from_everywhere;
pub mod map_everywhere;

#[cfg(test)]
mod tests {
    use super::{by_meaning, from_everywhere, map_everywhere};
    use std::num::IntErrorKind;

    type Order = (&'static str, &'static str, &'static str);

    /// Odgovori na sve porudžbine redom, isto za svako rešenje.
    macro_rules! run {
        ($m:ident, $orders:expr) => {{
            let items = [("sveska", 10, 60), ("olovka", 3, 25)];
            let mut stock = $m::Stock {
                items: items.map(|(n, c, p)| (n.to_string(), (c, p))).into(),
            };
            let mut out = Vec::new();
            for &(item, quantity, days) in $orders {
                let result = $m::accept(&mut stock, item, quantity, days);
                out.push($m::reply(&result));
            }
            out
        }};
    }

    const PAGE: [Order; 4] = [
        ("sveska", "2", "7"),
        ("sveska", "4", "2d"),
        ("olovka", "5", "3"),
        ("guma", "1", "3"),
    ];

    #[test]
    fn page_example() {
        assert_eq!(
            run!(by_meaning, &PAGE),
            [
                "120 din, rok 7",
                "ispravi rok",
                "ima samo 3",
                "nema artikla"
            ]
        );
        // Prepisan red: malo robe se javi kao nepostojeći artikal.
        assert_eq!(
            run!(map_everywhere, &PAGE),
            [
                "120 din, rok 7",
                "ispravi rok",
                "nema artikla",
                "nema artikla"
            ]
        );
        // Jedan From za oba broja: loš rok se javi kao loša količina.
        assert_eq!(
            run!(from_everywhere, &PAGE),
            [
                "120 din, rok 7",
                "ispravi količinu",
                "ima samo 3",
                "nema artikla"
            ]
        );
    }

    /// Rešenja se razilaze samo na opisanim greškama, i nigde drugde.
    #[test]
    fn differ_only_where_described() {
        let mut seen = [0, 0];
        for item in ["sveska", "olovka", "guma"] {
            for quantity in ["1", "3", "4", "11", "", "x", "4294967296"] {
                for days in ["0", "7", "2d", "-1"] {
                    let one = [(item, quantity, days); 2];
                    let good = run!(by_meaning, &one);
                    let map = run!(map_everywhere, &one);
                    let from = run!(from_everywhere, &one);
                    for (i, right) in good.iter().enumerate() {
                        if right.starts_with("ima samo") {
                            assert_eq!(map[i], "nema artikla");
                            seen[0] += 1;
                        } else {
                            assert_eq!(&map[i], right);
                        }
                        if right == "ispravi rok" {
                            assert_eq!(from[i], "ispravi količinu");
                            seen[1] += 1;
                        } else {
                            assert_eq!(&from[i], right);
                        }
                    }
                }
            }
        }
        assert!(seen[0] > 0 && seen[1] > 0);
    }

    /// Neuspela porudžbina ne menja stanje magacina.
    #[test]
    fn failure_leaves_the_stock_alone() {
        let orders = [("olovka", "5", "3"), ("olovka", "3", "3")];
        let expected = ["ima samo 3", "75 din, rok 3"];
        assert_eq!(run!(by_meaning, &orders), expected);
    }

    /// Varijanta je obična funkcija, pa uzrok ostaje ceo unutra.
    #[test]
    fn cause_is_kept() {
        use by_meaning::{OrderError, Stock, accept};
        let mut stock = Stock {
            items: Default::default(),
        };
        let kind = |days: &str, stock: &mut Stock| match accept(stock, "sveska", "1", days) {
            Err(OrderError::Days(e)) => *e.kind(),
            other => panic!("{other:?}"),
        };
        assert_eq!(kind("", &mut stock), IntErrorKind::Empty);
        assert_eq!(kind("2d", &mut stock), IntErrorKind::InvalidDigit);
        assert_eq!(kind("4294967296", &mut stock), IntErrorKind::PosOverflow);
    }

    mod own_types {
        use std::num::ParseIntError;
        use std::str::FromStr;

        #[derive(Debug, PartialEq)]
        pub struct QuantityError(pub ParseIntError);
        #[derive(Debug, PartialEq)]
        pub struct DaysError(pub ParseIntError);
        pub struct Quantity(pub u32);
        pub struct Days(pub u32);

        impl FromStr for Quantity {
            type Err = QuantityError;
            fn from_str(text: &str) -> Result<Self, QuantityError> {
                text.parse().map(Quantity).map_err(QuantityError)
            }
        }
        impl FromStr for Days {
            type Err = DaysError;
            fn from_str(text: &str) -> Result<Self, DaysError> {
                text.parse().map(Days).map_err(DaysError)
            }
        }

        #[derive(Debug, PartialEq)]
        pub enum OrderError {
            Quantity(QuantityError),
            Days(DaysError),
        }
        impl From<QuantityError> for OrderError {
            fn from(error: QuantityError) -> Self {
                Self::Quantity(error)
            }
        }
        impl From<DaysError> for OrderError {
            fn from(error: DaysError) -> Self {
                Self::Days(error)
            }
        }

        pub fn read(quantity: &str, days: &str) -> Result<u32, OrderError> {
            let quantity: Quantity = quantity.parse()?;
            let days: Days = days.parse()?;
            Ok(quantity.0 * days.0)
        }
    }

    /// Kad svaki podatak ima svoj tip, i `From` ima jedno značenje.
    #[test]
    fn own_types_bring_from_back() {
        use own_types::{OrderError, read};
        assert_eq!(read("2", "7"), Ok(14));
        assert!(matches!(read("x", "7"), Err(OrderError::Quantity(_))));
        assert!(matches!(read("2", "2d"), Err(OrderError::Days(_))));
    }

    /// Pretvaranja koja već postoje u standardnoj biblioteci.
    #[test]
    fn std_conversions() {
        use std::error::Error;
        use std::io::{self, ErrorKind};
        use std::sync::mpsc::{RecvError, TryRecvError};
        let nul = std::ffi::CString::new("a\0b").unwrap_err();
        assert_eq!(io::Error::from(nul).kind(), ErrorKind::InvalidInput);
        let missing = io::Error::from(ErrorKind::NotFound);
        assert_eq!(missing.kind(), ErrorKind::NotFound);
        assert_eq!(TryRecvError::from(RecvError), TryRecvError::Disconnected);
        let text: Box<dyn Error> = "tekst".into();
        assert_eq!(text.to_string(), "tekst");
    }
}
