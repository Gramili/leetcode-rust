//! Array of structs, struct of arrays: isti podaci po zapisima i po kolonama.
//!
//! Pogled samo na jedno polje niza zapisa ne postoji:
//! ```compile_fail,E0609
//! struct Item { id: u32, price: u32 }
//! let items = vec![Item { id: 1, price: 10 }];
//! let prices: &[u32] = &items[..].price;
//! ```

pub mod columns;
pub mod forgotten;
pub mod records;
pub mod take_record;

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;
    use std::mem::offset_of;

    #[test]
    fn page_example() {
        assert_eq!(records::run(3), 60);
        assert_eq!(columns::run(3), 60);
        assert_eq!(take_record::run(3), "1: 3 30 false");
        assert_eq!(forgotten::run(3), "1: 3 30 true");
    }

    /// Raspored bez `repr(C)` nije obećan. Ako test padne posle
    /// nadogradnje prevodioca, treba ispraviti sliku.
    #[test]
    fn layout_on_the_picture() {
        use records::Item;
        assert_eq!((size_of::<Item>(), align_of::<Item>()), (12, 4));
        assert_eq!(offset_of!(Item, id), 0);
        assert_eq!(offset_of!(Item, price), 4);
        assert_eq!(offset_of!(Item, sold), 8);
        assert_eq!(size_of::<columns::Items>(), 72);
    }

    /// Kolone nemaju prazne bajtove, a `collect` traži tačno koliko treba.
    #[test]
    fn nine_bytes_per_record() {
        for n in 2..=4u32 {
            let id: Vec<u32> = (1..=n).collect();
            let price: Vec<u32> = (1..=n).map(|id| 10 * id).collect();
            let sold: Vec<bool> = (1..=n).map(|id| id == 1).collect();
            let m = n as usize;
            assert_eq!(
                (id.capacity(), price.capacity(), sold.capacity()),
                (m, m, m)
            );
            let bytes = size_of_val(&id[..]) + size_of_val(&price[..]) + size_of_val(&sold[..]);
            assert_eq!(bytes, 9 * m);
        }
    }

    /// Koliko redova keša od 64 bajta dodirne `n` cena na razmaku `step`.
    fn lines(n: usize, first: usize, step: usize) -> usize {
        let bytes = (0..n).flat_map(|i| (0..4).map(move |b| first + i * step + b));
        bytes.map(|at| at / 64).collect::<HashSet<_>>().len()
    }

    /// Brojke iz tabele u pravilima.
    #[test]
    fn a_thousand_records() {
        assert_eq!(1000 * size_of::<records::Item>(), 12_000);
        assert_eq!(lines(1000, 4, 12), 188);
        assert_eq!(lines(1000, 0, 4), 63);
    }

    /// Popravka: kolone su skrivene, a briše se na jednom mestu.
    mod fixed {
        #[derive(Default)]
        pub struct Items {
            id: Vec<u32>,
            price: Vec<u32>,
            sold: Vec<bool>,
        }

        impl Items {
            pub fn push(&mut self, id: u32, price: u32, sold: bool) {
                self.id.push(id);
                self.price.push(price);
                self.sold.push(sold);
            }

            pub fn swap_remove(&mut self, i: usize) -> (u32, u32, bool) {
                (
                    self.id.swap_remove(i),
                    self.price.swap_remove(i),
                    self.sold.swap_remove(i),
                )
            }
        }
    }

    #[test]
    fn one_method_for_all_columns() {
        let mut items = fixed::Items::default();
        for id in 1..=3 {
            items.push(id, 10 * id, id == 1);
        }
        assert_eq!(items.swap_remove(0), (1, 10, true));
        assert_eq!(items.swap_remove(0), (3, 30, false));
    }

    /// `zip` stane kod najkraće kolone, pa višak prođe neprimećen.
    #[test]
    fn zip_hides_the_extra_value() {
        let (id, sold) = (vec![3, 2], vec![true, false, false]);
        let pairs: Vec<_> = id.iter().zip(&sold).collect();
        assert_eq!(pairs, [(&3, &true), (&2, &false)]);
    }

    /// Sortiranje po ceni: red se izračuna jednom, pa primeni na sve.
    #[test]
    fn sorting_columns_needs_an_order() {
        let (id, price) = (vec![1, 2, 3], vec![30, 10, 20]);
        let mut order: Vec<usize> = (0..id.len()).collect();
        order.sort_by_key(|&i| price[i]);
        let id: Vec<i32> = order.iter().map(|&i| id[i]).collect();
        assert_eq!(id, [2, 3, 1]);
    }
}
