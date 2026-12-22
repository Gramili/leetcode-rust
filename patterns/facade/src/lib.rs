//! Facade (GoF, Structural): porudžbina ide kroz lager, karticu i
//! dostavu. Isti primer sa klijentima koji sami zovu podsisteme, sa
//! fasadom i sa potvrdama koje redosled čuvaju u tipovima.
//!
//! Naplata bez potvrde o robi se ne prevodi:
//!
//! ```compile_fail,E0308
//! use pat_facade::tokens::Card;
//! let mut card = Card { balance: 1000 };
//! card.charge(500);
//! ```
//!
//! Ista potvrda ne može da se naplati dvaput:
//!
//! ```compile_fail,E0382
//! use pat_facade::tokens::{Card, Stock};
//! let reservation = Stock::new(5).reserve(1).expect("ima robe");
//! let mut card = Card { balance: 1000 };
//! card.charge(reservation);
//! card.charge(reservation);
//! ```

pub mod callers;
pub mod facade;
pub mod tokens;

#[cfg(test)]
mod tests {
    use super::{callers, facade, tokens};

    type State = (u32, u32, u32);

    /// Stanje posle svih porudžbina: lager, kartica, poslato.
    fn by_callers(free: u32, balance: u32, orders: &[(&str, u32)]) -> State {
        let mut shop = callers::Shop {
            stock: callers::Stock::new(free),
            card: callers::Card::new(balance),
            shipping: callers::Shipping::default(),
        };
        for &(who, pieces) in orders {
            if who == "sajt" {
                callers::website(&mut shop, pieces);
            } else {
                callers::phone(&mut shop, pieces);
            }
        }
        (shop.stock.free(), shop.card.balance(), shop.shipping.sent())
    }

    fn by_facade(free: u32, balance: u32, orders: &[(&str, u32)]) -> State {
        let mut store = facade::Store::new(facade::Stock::new(free), facade::Card::new(balance));
        for &(who, pieces) in orders {
            if who == "sajt" {
                facade::website(&mut store, pieces);
            } else {
                facade::phone(&mut store, pieces);
            }
        }
        store.status()
    }

    fn by_tokens(free: u32, balance: u32, orders: &[(&str, u32)]) -> State {
        let mut shop = tokens::Shop {
            stock: tokens::Stock::new(free),
            card: tokens::Card { balance },
            shipping: tokens::Shipping::default(),
        };
        for &(_, pieces) in orders {
            tokens::website(&mut shop, pieces);
        }
        (shop.stock.free(), shop.card.balance, shop.shipping.sent)
    }

    /// Primer sa stranice: telefon naplati bez robe, a sajt zadrži robu.
    #[test]
    fn page_example() {
        let orders = [("sajt", 2), ("telefon", 4), ("sajt", 3)];
        assert_eq!(by_callers(5, 4000, &orders), (0, 1000, 2));
        assert_eq!(by_facade(5, 4000, &orders), (0, 1500, 5));
        assert_eq!(by_tokens(5, 4000, &orders), (0, 1500, 5));
    }

    /// Ništa se ne gubi: novac i roba uvek odgovaraju poslatom.
    #[test]
    fn books_always_balance() {
        let mut broken = 0;
        for code in 0..400_u32 {
            let orders = [
                ("sajt", code % 5 + 1),
                ("telefon", code / 5 % 5 + 1),
                ("sajt", code / 25 % 4 + 1),
            ];
            let (free, balance) = (code % 7, code % 9 * 500);
            let state = by_facade(free, balance, &orders);
            assert_eq!(state, by_tokens(free, balance, &orders));
            let (left, money, sent) = state;
            assert_eq!(left + sent, free);
            assert_eq!(money + sent * facade::PRICE, balance);
            let (left, money, sent) = by_callers(free, balance, &orders);
            broken += u32::from(left + sent != free || money + sent * 500 != balance);
        }
        assert!(broken > 0);
    }

    #[test]
    fn facade_says_why() {
        use facade::{Card, OrderError, Stock, Store};
        let mut store = Store::new(Stock::new(3), Card::new(1000));
        assert_eq!(store.order(4), Err(OrderError::NoStock));
        assert_eq!(store.order(3), Err(OrderError::NoMoney));
        assert_eq!(store.status(), (3, 1000, 0));
        assert_eq!(store.order(2), Ok(()));
        assert_eq!(facade::phone(&mut store, 9), "nema robe");
    }

    /// Potvrda koja nije iskorišćena vraća robu čim nestane.
    #[test]
    fn dropped_reservation_returns_the_goods() {
        let stock = tokens::Stock::new(5);
        {
            let _kept = stock.reserve(4);
            assert_eq!(stock.free(), 1);
        }
        assert_eq!(stock.free(), 5);
    }
}
