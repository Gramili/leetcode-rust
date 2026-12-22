//! Split borrows instead of borrowing all of self: naplata korpe.
//! Kopija korpe, slobodna funkcija nad poljem, i polica kao zaseban tip.
//!
//! Metoda sa `&mut self` traži celu strukturu, i ono što ne dira:
//!
//! ```compile_fail,E0502
//! struct Shop {
//!     cart: Vec<u32>,
//!     total: u32,
//! }
//! impl Shop {
//!     fn add(&mut self, price: u32) {
//!         self.total += price;
//!     }
//!     fn checkout(&mut self) {
//!         for price in &self.cart {
//!             self.add(*price);
//!         }
//!     }
//! }
//! ```
//!
//! Isto telo, upisano na mesto poziva, prolazi:
//!
//! ```
//! struct Shop {
//!     cart: Vec<u32>,
//!     total: u32,
//! }
//! impl Shop {
//!     fn checkout(&mut self) {
//!         for price in &self.cart {
//!             self.total += price;
//!         }
//!     }
//! }
//! let mut shop = Shop { cart: vec![2, 3], total: 0 };
//! shop.checkout();
//! assert_eq!(shop.total, 5);
//! ```
//!
//! I metoda koja samo čita jedno polje drži celu strukturu:
//!
//! ```compile_fail,E0502
//! struct Shop {
//!     cart: Vec<u32>,
//!     total: u32,
//! }
//! impl Shop {
//!     fn cart(&self) -> &[u32] {
//!         &self.cart
//!     }
//!     fn checkout(&mut self) {
//!         for price in self.cart() {
//!             self.total += price;
//!         }
//!     }
//! }
//! ```
//!
//! Dva indeksa istog niza prevodilac ne razlikuje:
//!
//! ```compile_fail,E0499
//! let mut left = [5, 8, 2];
//! let (a, b) = (&mut left[0], &mut left[2]);
//! std::mem::swap(a, b);
//! ```
//!
//! Do izdanja 2018 zatvorenje hvata celu promenljivu:
//!
//! ```compile_fail,E0502,edition2018
//! struct Shop { cart: Vec<u32>, total: u32 }
//! let mut shop = Shop { cart: vec![2, 3], total: 0 };
//! let cart = &shop.cart;
//! let mut add = |price: &u32| shop.total += price;
//! cart.iter().for_each(&mut add);
//! ```
//!
//! Od izdanja 2021 hvata samo polje koje koristi:
//!
//! ```edition2021
//! struct Shop { cart: Vec<u32>, total: u32 }
//! let mut shop = Shop { cart: vec![2, 3], total: 0 };
//! let cart = &shop.cart;
//! let mut add = |price: &u32| shop.total += price;
//! cart.iter().for_each(&mut add);
//! assert_eq!(shop.total, 5);
//! ```
//!
//! Ali metoda pozvana u zatvorenju opet traži sve:
//!
//! ```compile_fail,E0502,edition2021
//! struct Shop { cart: Vec<u32>, total: u32 }
//! impl Shop {
//!     fn add(&mut self, price: &u32) { self.total += price; }
//! }
//! let mut shop = Shop { cart: vec![2, 3], total: 0 };
//! let cart = &shop.cart;
//! let mut add = |price: &u32| shop.add(price);
//! cart.iter().for_each(&mut add);
//! ```
//!
//! Kroz čuvara svako polje ide preko `deref`, pa podela ne radi:
//!
//! ```compile_fail,E0502
//! use std::sync::Mutex;
//! struct Shop { cart: Vec<u32>, total: u32 }
//! let lock = Mutex::new(Shop { cart: vec![2, 3], total: 0 });
//! let mut shop = lock.lock().unwrap();
//! for price in &shop.cart {
//!     shop.total += price;
//! }
//! ```
//!
//! Jedan red vraća običnu pozajmicu, i polja su opet odvojena:
//!
//! ```
//! use std::sync::Mutex;
//! struct Shop { cart: Vec<u32>, total: u32 }
//! let lock = Mutex::new(Shop { cart: vec![2, 3], total: 0 });
//! let mut guard = lock.lock().unwrap();
//! let shop = &mut *guard;
//! for price in &shop.cart {
//!     shop.total += price;
//! }
//! assert_eq!(shop.total, 5);
//! ```
//!
//! Rastavljanje strukture: novo polje ovde ne može da prođe neprimećeno.
//!
//! ```compile_fail,E0027
//! struct Shop { cart: Vec<u32>, total: u32, coupon: u32 }
//! fn checkout(shop: &mut Shop) {
//!     let Shop { cart, total } = shop;
//!     *total += cart.iter().sum::<u32>();
//! }
//! ```

pub mod copy;
pub mod fields;
pub mod parts;

#[cfg(test)]
mod tests {
    use super::{copy, fields, parts};

    type Report = (u32, Vec<String>, Vec<u32>);

    const CART: [(&str, u32); 4] = [("cigla", 30), ("crep", 60), ("pesak", 2), ("cigla", 80)];
    const STOCK: [(&str, u32, u32); 3] = [("cigla", 100, 5), ("crep", 50, 8), ("pesak", 4, 20)];

    macro_rules! run {
        ($m:ident, $cart:expr, $stock:expr, $wrap:expr, $($items:ident).+) => {{
            let cart = $cart.iter().map(|(name, qty)| $m::Line {
                name: name.to_string(),
                qty: *qty,
            });
            let stock = $stock.iter().map(|(name, left, price)| $m::Item {
                name: name.to_string(),
                left: *left,
                price: *price,
            });
            let mut shop = $m::Shop {
                cart: cart.collect(),
                stock: $wrap(stock.collect::<Vec<_>>()),
                total: 0,
                missing: Vec::new(),
            };
            shop.checkout();
            let left: Vec<u32> = shop.$($items).+.iter().map(|i| i.left).collect();
            (shop.total, shop.missing, left)
        }};
    }

    fn all(cart: &[(&str, u32)], stock: &[(&str, u32, u32)]) -> [Report; 3] {
        [
            run!(copy, cart, stock, |v| v, stock),
            run!(fields, cart, stock, |v| v, stock),
            run!(
                parts,
                cart,
                stock,
                |items| parts::Shelf { items },
                stock.items
            ),
        ]
    }

    #[test]
    fn page_example() {
        let missing = vec!["crep".to_string(), "cigla".to_string()];
        let expected = (190, missing, vec![70, 50, 2]);
        for report in all(&CART, &STOCK) {
            assert_eq!(report, expected);
        }
    }

    #[test]
    fn same_on_many_inputs() {
        let names = ["a", "b", "c"];
        let mut seed = 7u32;
        let mut next = |n: u32| {
            seed = seed.wrapping_mul(1_103_515_245).wrapping_add(12_345);
            (seed >> 16) % n
        };
        for _ in 0..500 {
            let cart: Vec<(&str, u32)> = (0..next(6))
                .map(|_| (names[next(3) as usize], next(9)))
                .collect();
            let stock: Vec<(&str, u32, u32)> = names[..next(3) as usize]
                .iter()
                .map(|n| (*n, next(15), next(9)))
                .collect();
            let [a, b, c] = all(&cart, &stock);
            assert_eq!(a, b);
            assert_eq!(b, c);
        }
    }

    /// Polica se koristi i bez prodavnice, što delu bez `self` nije dato.
    #[test]
    fn shelf_works_alone() {
        let item = parts::Item {
            name: "cigla".to_string(),
            left: 3,
            price: 5,
        };
        let mut shelf = parts::Shelf { items: vec![item] };
        assert_eq!(shelf.take("cigla", 2), Some(10));
        assert_eq!(shelf.take("cigla", 2), None);
    }

    #[test]
    fn two_parts_of_one_slice() {
        let mut left = [5, 8, 2];
        let (head, tail) = left.split_at_mut(2);
        head[0] -= 4;
        tail[0] += 4;
        assert_eq!(left, [1, 8, 6]);
        // Isti račun sa dva indeksa odjednom.
        let [from, to] = left.get_disjoint_mut([2, 0]).unwrap();
        *from -= 4;
        *to += 4;
        assert_eq!(left, [5, 8, 2]);
        // Isti indeks dvaput je greška, a ne dve pozajmice istog broja.
        assert!(left.get_disjoint_mut([1, 1]).is_err());
    }

    /// Strukturu može da rastavi i obrazac, u jednom redu.
    #[test]
    fn destructure_self() {
        struct Shop {
            cart: Vec<u32>,
            total: u32,
        }
        let mut shop = Shop {
            cart: vec![2, 3],
            total: 0,
        };
        let Shop { cart, total } = &mut shop;
        cart.iter().for_each(|price| *total += price);
        assert_eq!(shop.total, 5);
    }

    /// Petlja po indeksu prolazi, jer pozajmica traje samo jedan red.
    #[test]
    fn index_loop() {
        struct Shop {
            cart: Vec<u32>,
            total: u32,
        }
        impl Shop {
            fn add(&mut self, price: u32) {
                self.total += price;
            }
        }
        let mut shop = Shop {
            cart: vec![2, 3],
            total: 0,
        };
        for i in 0..shop.cart.len() {
            let price = shop.cart[i];
            shop.add(price);
        }
        assert_eq!(shop.total, 5);
    }
}
