//! Newtype instead of primitive: otkazivanje narudžbine, sa dva broja koja
//! se lako zamene. Prvo oba kao `u64`, pa svaki sa svojim tipom.
//!
//! Ispravan redosled se prevodi:
//!
//! ```
//! use pat_newtype::newtype::{OrderId, Shop, UserId};
//! fn handle(shop: &mut Shop, order: OrderId, user: UserId) {
//!     let _ = shop.cancel(user, order);
//! }
//! ```
//!
//! Isti kod sa zamenjenim argumentima ne:
//!
//! ```compile_fail,E0308
//! use pat_newtype::newtype::{OrderId, Shop, UserId};
//! fn handle(shop: &mut Shop, order: OrderId, user: UserId) {
//!     let _ = shop.cancel(order, user);
//! }
//! ```
//!
//! Ni goli broj više ne može da uđe:
//!
//! ```compile_fail,E0308
//! use pat_newtype::newtype::{Shop, UserId};
//! fn handle(shop: &mut Shop, user: UserId) {
//!     let _ = shop.cancel(user, 7);
//! }
//! ```
//!
//! Van modula se unutrašnji broj ne vidi, niti se tip pravi mimo `new`:
//!
//! ```compile_fail,E0616
//! fn raw(user: pat_newtype::newtype::UserId) -> u64 {
//!     user.0
//! }
//! ```
//!
//! ```compile_fail,E0603
//! let user = pat_newtype::newtype::UserId(7);
//! ```
//!
//! Identifikatori se ne sabiraju, jer `Add` niko nije napisao:
//!
//! ```compile_fail,E0369
//! use pat_newtype::newtype::UserId;
//! let sum = UserId::new(7) + UserId::new(12);
//! ```
//!
//! Iznosi smeju, ali ne u različitom novcu (vidi test
//! `money_gets_only_what_makes_sense`):
//!
//! ```compile_fail,E0308
//! struct Dinars(u64);
//! struct Euros(u64);
//! impl std::ops::Add for Dinars {
//!     type Output = Dinars;
//!     fn add(self, other: Dinars) -> Dinars {
//!         Dinars(self.0 + other.0)
//!     }
//! }
//! let sum = Dinars(1200) + Euros(10);
//! ```
//!
//! Strani trait na stranom tipu ne može, a na svom omotaču može
//! (vidi test `orphan_rule`):
//!
//! ```compile_fail,E0117
//! impl std::fmt::Display for Vec<String> {
//!     fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result {
//!         f.write_str(&self.join(", "))
//!     }
//! }
//! ```
//!
//! Bez `repr(transparent)` prevodilac upozorava na granici ka C-u:
//!
//! ```compile_fail
//! #![deny(improper_ctypes_definitions)]
//! pub struct Id(u64);
//! pub extern "C" fn raw(id: Id) -> u64 { id.0 }
//! ```
//!
//! ```
//! #![deny(improper_ctypes_definitions)]
//! #[repr(transparent)]
//! pub struct Id(u64);
//! pub extern "C" fn raw(id: Id) -> u64 { id.0 }
//! ```

pub mod bare;
pub mod newtype;

#[cfg(test)]
mod tests {
    use super::newtype::{OrderId, UserId};
    use super::{bare, newtype};

    const USERS: [(u64, &str); 2] = [(7, "Mira"), (12, "Goran")];
    const ORDERS: [(u64, &str); 3] = [(7, "Ana"), (12, "Boris"), (19, "Vera")];

    /// Ishod kao na stranici: `otkazana 12 (Boris), upisan 7`.
    fn by_number(users: &[(u64, &str)], orders: &[(u64, &str)], order: u64, user: u64) -> String {
        let mut shop = bare::Shop::default();
        shop.users
            .extend(users.iter().map(|&(id, n)| (id, n.into())));
        shop.orders.extend(orders.iter().map(|&(id, n)| {
            let customer = n.into();
            (
                id,
                bare::Order {
                    customer,
                    cancelled_by: None,
                },
            )
        }));
        if let Err(e) = bare::handle(&mut shop, order, user) {
            return e;
        }
        let hit = shop
            .orders
            .iter()
            .find_map(|(id, o)| o.cancelled_by.map(|u| (id, &o.customer, u)));
        let (id, name, by) = hit.unwrap();
        format!("otkazana {id} ({name}), upisan {by}")
    }

    fn by_type(users: &[(u64, &str)], orders: &[(u64, &str)], order: u64, user: u64) -> String {
        let mut shop = newtype::Shop::default();
        shop.users
            .extend(users.iter().map(|&(id, n)| (UserId::new(id), n.into())));
        shop.orders.extend(orders.iter().map(|&(id, n)| {
            let customer = n.into();
            (
                OrderId::new(id),
                newtype::Order {
                    customer,
                    cancelled_by: None,
                },
            )
        }));
        if let Err(e) = newtype::handle(&mut shop, OrderId::new(order), UserId::new(user)) {
            return e;
        }
        let hit = shop
            .orders
            .iter()
            .find_map(|(id, o)| o.cancelled_by.map(|u| (id, &o.customer, u)));
        let (id, name, by) = hit.unwrap();
        format!("otkazana {id} ({name}), upisan {by}")
    }

    /// Goran (12) otkazuje Aninu narudžbinu 7, a nestane Borisova.
    #[test]
    fn page_example() {
        assert_eq!(
            by_number(&USERS, &ORDERS, 7, 12),
            "otkazana 12 (Boris), upisan 7"
        );
        assert_eq!(
            by_type(&USERS, &ORDERS, 7, 12),
            "otkazana 7 (Ana), upisan 12"
        );
    }

    /// Kad su brojevi jednaki, zamena se ne vidi: takav test ne vredi.
    #[test]
    fn equal_numbers_hide_the_bug() {
        let (users, orders) = ([(1, "Mira")], [(1, "Ana")]);
        assert_eq!(
            by_number(&users, &orders, 1, 1),
            by_type(&users, &orders, 1, 1)
        );
    }

    /// Greška se javi sama samo kad broj slučajno ne postoji u drugoj tabeli.
    #[test]
    fn bug_shows_only_by_luck() {
        assert_eq!(by_number(&USERS, &ORDERS, 19, 12), "nema korisnika 19");
        assert_eq!(
            by_type(&USERS, &ORDERS, 19, 12),
            "otkazana 19 (Vera), upisan 12"
        );
    }

    /// Svi parovi: goli broj radi tačno ono što bi tip uradio sa zamenjenim.
    #[test]
    fn bare_is_the_swapped_one() {
        for order in 0..22 {
            for user in 0..22 {
                assert_eq!(
                    by_number(&USERS, &ORDERS, order, user),
                    by_type(&USERS, &ORDERS, user, order)
                );
            }
        }
    }

    /// Tip ne zauzima ništa, ni u polju ni u nizu.
    #[test]
    fn same_size_as_u64() {
        assert_eq!(size_of::<UserId>(), size_of::<u64>());
        assert_eq!(align_of::<UserId>(), align_of::<u64>());
        assert_eq!(size_of::<[UserId; 100]>(), 800);
        assert_eq!(size_of::<newtype::Order>(), size_of::<bare::Order>());
    }

    /// `type` je samo drugo ime: zamena prolazi.
    #[test]
    fn alias_does_not_help() {
        type User = u64;
        type Order = u64;
        fn cancel(user: User, order: Order) -> String {
            format!("otkazana {order}, upisan {user}")
        }
        let (order, user): (Order, User) = (7, 12);
        assert_eq!(cancel(order, user), "otkazana 12, upisan 7");
    }

    /// Imenovana polja: zamena se vidi pri čitanju, ali se prevodi.
    #[test]
    fn named_fields_only_help_the_reader() {
        struct Cancel {
            user: u64,
            order: u64,
        }
        let (order, user) = (7, 12);
        let request = Cancel {
            user: order,
            order: user,
        };
        assert_eq!((request.user, request.order), (7, 12));
    }

    /// `From<u64>` na obe strane: `.into()` pogodi tip umesto čoveka.
    #[test]
    fn from_brings_the_bug_back() {
        struct User(u64);
        struct Order(u64);
        impl From<u64> for User {
            fn from(raw: u64) -> User {
                User(raw)
            }
        }
        impl From<u64> for Order {
            fn from(raw: u64) -> Order {
                Order(raw)
            }
        }
        fn cancel(user: User, order: Order) -> (u64, u64) {
            (user.0, order.0)
        }
        let (order, user) = (7u64, 12u64);
        assert_eq!(cancel(order.into(), user.into()), (7, 12));
    }

    /// `Deref` na u64: svaki identifikator opet može tamo gde ide broj.
    #[test]
    fn deref_brings_the_bug_back() {
        struct User(u64);
        struct Order(u64);
        impl std::ops::Deref for User {
            type Target = u64;
            fn deref(&self) -> &u64 {
                &self.0
            }
        }
        impl std::ops::Deref for Order {
            type Target = u64;
            fn deref(&self) -> &u64 {
                &self.0
            }
        }
        fn load_user(id: &u64) -> String {
            format!("korisnik {id}")
        }
        let (user, order) = (User(7), Order(7));
        assert_eq!(load_user(&order), "korisnik 7");
        assert!(*user == *order);
        assert_eq!(user.pow(2), 49);
    }

    /// Iznos sme da se sabira i da se množi brojem, ali ne i sa evrima.
    #[test]
    fn money_gets_only_what_makes_sense() {
        use std::ops::{Add, Mul};
        #[derive(Clone, Copy, Debug, PartialEq)]
        struct Dinars(u64);
        impl Add for Dinars {
            type Output = Dinars;
            fn add(self, other: Dinars) -> Dinars {
                Dinars(self.0 + other.0)
            }
        }
        impl Mul<u64> for Dinars {
            type Output = Dinars;
            fn mul(self, count: u64) -> Dinars {
                Dinars(self.0 * count)
            }
        }
        assert_eq!(Dinars(1200) * 2 + Dinars(300), Dinars(2700));
    }

    /// Jedan generički tip umesto po jednog za svaku tabelu.
    #[test]
    fn generic_id() {
        use std::marker::PhantomData;
        struct Id<T>(u64, PhantomData<T>);
        struct User;
        struct Order;
        fn cancel(user: Id<User>, order: Id<Order>) -> (u64, u64) {
            (user.0, order.0)
        }
        assert_eq!(cancel(Id(12, PhantomData), Id(7, PhantomData)), (12, 7));
        assert_eq!(size_of::<Id<User>>(), 8);
    }

    #[test]
    fn orphan_rule() {
        struct Names(Vec<String>);
        impl std::fmt::Display for Names {
            fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result {
                f.write_str(&self.0.join(", "))
            }
        }
        let names = Names(vec!["Ana".into(), "Boris".into()]);
        assert_eq!(names.to_string(), "Ana, Boris");
    }
}
