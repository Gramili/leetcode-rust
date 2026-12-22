//! Modular monolith: lager, prodaja i nabavka u jednom programu. Otvorena
//! polja, uska lica modula, i isti moduli kao odvojene službe.
//!
//! Privatno polje se iz susednog modula ne može pročitati:
//!
//! ```compile_fail,E0616
//! mod stock {
//!     pub struct Stock {
//!         shelf: u32,
//!     }
//! }
//! mod sales {
//!     pub fn sell(qty: u32, stock: &crate::stock::Stock) -> bool {
//!         stock.shelf >= qty
//!     }
//! }
//! fn main() {}
//! ```
//!
//! `pub(crate)` ga pušta svima u istom paketu, pa ovde ne čuva ništa:
//!
//! ```
//! mod stock {
//!     pub struct Stock {
//!         pub(crate) shelf: u32,
//!     }
//! }
//! mod sales {
//!     pub fn sell(qty: u32, stock: &crate::stock::Stock) -> bool {
//!         stock.shelf >= qty
//!     }
//! }
//! fn main() {}
//! ```
//!
//! Preko granice paketa isto to polje više nije dostupno. Ovaj primer je
//! zaseban paket, a [`Shelf`] je iz ovog:
//!
//! ```compile_fail,E0616
//! let shelf = arch_modular_monolith::Shelf::new(10);
//! println!("{}", shelf.count);
//! ```
//!
//! Privatan modul se spolja ne može ni imenovati:
//!
//! ```compile_fail,E0603
//! mod stock {
//!     mod ledger {
//!         pub fn write_off() {}
//!     }
//! }
//! fn sell() {
//!     stock::ledger::write_off();
//! }
//! fn main() {}
//! ```
//!
//! Strukturu sa privatnim poljem niko drugi ne može da sastavi, pa ne može
//! ni da zaobiđe proveru u `hold`:
//!
//! ```compile_fail,E0451
//! use arch_modular_monolith::narrow_face::stock::Stock;
//! let stock = Stock { shelf: 2, held: 9 };
//! ```

pub mod narrow_face;
pub mod open_fields;
pub mod services;

/// Služi samo primerima iznad: polje vidljivo u celom paketu.
pub struct Shelf {
    pub(crate) count: u32,
}

impl Shelf {
    pub fn new(count: u32) -> Shelf {
        Shelf { count }
    }

    pub fn is_empty(&self) -> bool {
        self.count == 0
    }
}

#[cfg(test)]
mod tests {
    use super::services::network::{Link, NoReply};
    use super::services::sales::Sale;
    use super::{Shelf, narrow_face, open_fields, services};

    /// Kupci redom, nabavka na kraju dana, pa preuzimanje rezervacije.
    fn open(shelf: u32, held: u32, buyers: &[u32], min: u32) -> (Vec<bool>, bool, u32) {
        let mut stock = open_fields::stock::Stock { shelf, held };
        let sold = buyers
            .iter()
            .map(|&qty| open_fields::sales::sell(qty, &mut stock));
        let sold = sold.collect();
        let order = open_fields::supply::must_order(min, &stock);
        (sold, order, stock.pick_up())
    }

    fn narrow(shelf: u32, held: u32, buyers: &[u32], min: u32) -> (Vec<bool>, bool, u32) {
        let mut stock = narrow_face::stock::Stock::new(shelf);
        assert!(stock.hold(held));
        let sold = buyers
            .iter()
            .map(|&qty| narrow_face::sales::sell(qty, &mut stock));
        let sold = sold.collect();
        let order = narrow_face::supply::must_order(min, &stock);
        let left = stock.available();
        let missing = stock.pick_up();
        assert_eq!(stock.available(), left);
        (sold, order, missing)
    }

    /// Primer sa stranice: 10 na polici, 6 rezervisano, kupci traže 5 i 3.
    #[test]
    fn page_example() {
        assert_eq!(open(10, 6, &[5, 3], 2), (vec![true, true], false, 4));
        assert_eq!(narrow(10, 6, &[5, 3], 2), (vec![false, true], true, 0));
    }

    /// Dok rezervacija nema, oba se ponašaju isto. Zato greška i ostane.
    #[test]
    fn same_until_something_is_held() {
        for shelf in 0..8 {
            for a in 1..6 {
                for b in 1..6 {
                    for min in 0..4 {
                        let buyers = [a, b];
                        assert_eq!(open(shelf, 0, &buyers, min), narrow(shelf, 0, &buyers, min));
                    }
                }
            }
        }
    }

    /// Uz usko lice nijedan niz kupaca ne može da proda tuđu rezervaciju.
    #[test]
    fn held_goods_are_never_sold() {
        for shelf in 0..8 {
            for held in 0..=shelf {
                for a in 1..6 {
                    for b in 1..6 {
                        let (sold, _, missing) = narrow(shelf, held, &[a, b], 1);
                        assert_eq!(missing, 0);
                        let gone = u32::from(sold[0]) * a + u32::from(sold[1]) * b;
                        assert!(gone + held <= shelf);
                    }
                }
            }
        }
        let mut stock = narrow_face::stock::Stock::new(3);
        assert!(!stock.hold(4));
        assert_eq!(stock.available(), 3);
    }

    fn link(lost_at: Option<usize>) -> Link {
        Link {
            server: services::stock::Stock::new(10, 6).unwrap(),
            lost_at,
            calls: 0,
        }
    }

    /// Odgovor drugom kupcu se izgubi: roba je skinuta, a prodaja ne zna.
    #[test]
    fn lost_reply_leaves_the_outcome_unknown() {
        let mut stock = link(Some(2));
        assert_eq!(services::sales::sell(5, &mut stock), Sale::Refused);
        assert_eq!(services::sales::sell(3, &mut stock), Sale::Unknown);
        assert_eq!(stock.server.available(), 1);
    }

    /// Ponovljen zahtev skine robu dvaput, ako je bude dovoljno.
    #[test]
    fn blind_retry_takes_twice() {
        let mut stock = link(Some(1));
        assert_eq!(stock.take(2), Err(NoReply));
        assert_eq!(stock.take(2), Ok(true));
        assert_eq!(stock.server.available(), 0);
    }

    #[test]
    fn service_without_failures_agrees() {
        let mut stock = link(None);
        assert_eq!(services::sales::sell(5, &mut stock), Sale::Refused);
        assert_eq!(services::sales::sell(3, &mut stock), Sale::Sold);
        assert!(services::stock::Stock::new(2, 3).is_none());
    }

    #[test]
    fn crate_wide_field_is_open_inside_the_crate() {
        let shelf = Shelf::new(0);
        assert!(shelf.is_empty() && shelf.count == 0);
    }

    /// Pad u jednom modulu obara nit u kojoj su i ostali.
    #[test]
    fn panic_crosses_module_walls() {
        let day = std::panic::catch_unwind(|| {
            let stock = narrow_face::stock::Stock::new(1);
            let list = [stock.available()];
            // Nabavka greškom gleda drugu policu.
            let next = list.len();
            list[next]
        });
        assert!(day.is_err());
    }
}
