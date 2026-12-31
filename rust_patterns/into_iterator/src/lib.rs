//! IntoIterator for your own type: kombi sa pregradama, od kojih su neke
//! prazne. Petlja preko javnog polja, preko metoda `iter` i `iter_mut`, i
//! preko tri `impl IntoIterator`: za `&Van`, `&mut Van` i `Van`.
//!
//! Metoda `iter` sama nije dovoljna da `for` primi kombi:
//!
//! ```compile_fail,E0277
//! use pat_into_iterator::methods::Van;
//! let van = Van::new(vec![]);
//! for parcel in &van {}
//! ```
//!
//! Sa tri `impl` bloka rade sva tri oblika:
//!
//! ```
//! use pat_into_iterator::three_forms::{Parcel, Van};
//! let ana = Parcel { name: "ana".into(), weight: 6, fee: 200 };
//! let mut van = Van::new(vec![None, Some(ana), None]);
//! for parcel in &van {
//!     let _: &Parcel = parcel;
//! }
//! for parcel in &mut van {
//!     parcel.fee += 50;
//! }
//! for parcel in van {
//!     let owned: Parcel = parcel;
//!     assert_eq!(owned.fee, 250);
//! }
//! ```
//!
//! Posle `for parcel in van` kombija više nema:
//!
//! ```compile_fail,E0382
//! use pat_into_iterator::three_forms::Van;
//! let van = Van::new(vec![]);
//! for parcel in van {}
//! van.iter();
//! ```
//!
//! Dok petlja gleda, kombi ne može da se menja:
//!
//! ```compile_fail,E0502
//! use pat_into_iterator::three_forms::Van;
//! let mut van = Van::new(vec![]);
//! for parcel in &van {
//!     for other in &mut van {}
//!     let weight = parcel.weight;
//! }
//! ```
//!
//! Zamka: kad postoji samo `impl` za `&Bag`, poziv `bag.into_iter()` se
//! prevodi, ali daje pozajmljene članove:
//!
//! ```
//! struct Bag(Vec<String>);
//! impl<'a> IntoIterator for &'a Bag {
//!     type Item = &'a String;
//!     type IntoIter = std::slice::Iter<'a, String>;
//!     fn into_iter(self) -> Self::IntoIter {
//!         self.0.iter()
//!     }
//! }
//! let bag = Bag(vec!["ana".into()]);
//! let seen: Vec<&String> = bag.into_iter().collect();
//! assert_eq!(seen, ["ana"]);
//! assert_eq!(bag.0.len(), 1); // torba je i dalje tu
//! ```
//!
//! Petlja `for x in bag` ne pozajmljuje sama, pa se ne prevodi:
//!
//! ```compile_fail,E0277
//! struct Bag(Vec<String>);
//! impl<'a> IntoIterator for &'a Bag {
//!     type Item = &'a String;
//!     type IntoIter = std::slice::Iter<'a, String>;
//!     fn into_iter(self) -> Self::IntoIter {
//!         self.0.iter()
//!     }
//! }
//! let bag = Bag(vec!["ana".into()]);
//! for name in bag {}
//! ```
//!
//! `BinaryHeap` namerno nema `&mut`: izmena člana bi pokvarila red.
//!
//! ```compile_fail,E0277
//! let mut heap = std::collections::BinaryHeap::from([3, 1]);
//! for value in &mut heap {}
//! ```

pub mod methods;
pub mod open_field;
pub mod three_forms;

#[cfg(test)]
mod tests {
    use super::{methods, open_field, three_forms};

    type Slots<'a> = &'a [Option<(&'a str, usize)>];

    macro_rules! slots {
        ($module:ident, $list:expr) => {
            $list
                .iter()
                .map(|slot| {
                    slot.map(|(name, weight)| $module::Parcel {
                        name: name.to_string(),
                        weight,
                        fee: 200,
                    })
                })
                .collect::<Vec<_>>()
        };
    }

    fn all(list: Slots) -> [(usize, Vec<(String, u32)>); 3] {
        let slots = slots!(open_field, list);
        [
            open_field::finish(open_field::Van { slots }),
            methods::finish(methods::Van::new(slots!(methods, list))),
            three_forms::finish(three_forms::Van::new(slots!(three_forms, list))),
        ]
    }

    fn bills(list: &[(&str, u32)]) -> Vec<(String, u32)> {
        list.iter().map(|&(n, fee)| (n.to_string(), fee)).collect()
    }

    const PAGE: Slots = &[
        Some(("ana", 6)),
        None,
        Some(("ivo", 4)),
        None,
        Some(("eva", 2)),
    ];

    /// Prazne pregrade spuste prosek, pa ivo plati doplatu bez razloga.
    #[test]
    fn page_example() {
        let [open, methods, three] = all(PAGE);
        assert_eq!(
            open,
            (2, bills(&[("ana", 250), ("ivo", 250), ("eva", 200)]))
        );
        let right = (4, bills(&[("ana", 250), ("ivo", 200), ("eva", 200)]));
        assert_eq!(methods, right);
        assert_eq!(three, right);
    }

    /// Bez praznih pregrada se greška ne vidi.
    #[test]
    fn full_van_hides_the_mistake() {
        let [open, methods, three] = all(&[Some(("ana", 6)), Some(("ivo", 2))]);
        assert_eq!(open, methods);
        assert_eq!(open, three);
        let empty = all(&[None, None]);
        assert!(empty.iter().all(|r| *r == (0, vec![])));
        assert!(all(&[]).iter().all(|r| *r == (0, vec![])));
    }

    /// Oba ispravna rešenja se slažu za svaki raspored praznih mesta.
    #[test]
    fn methods_agree_with_three_forms() {
        for mask in 0..64_usize {
            let list: Vec<_> = (0..6)
                .map(|i| (mask >> i & 1 == 1).then_some(("x", i * 3 % 7)))
                .collect();
            let [_, methods, three] = all(&list);
            assert_eq!(methods, three);
            assert_eq!(three.1.len(), mask.count_ones() as usize);
        }
    }

    /// Preuzet paket nosi isto ime, na istoj adresi.
    #[test]
    fn owned_loop_does_not_copy_the_name() {
        let van = three_forms::Van::new(slots!(three_forms, PAGE));
        let before: Vec<_> = van.iter().map(|p| p.name.as_ptr()).collect();
        let names: Vec<String> = van.into_iter().map(|p| p.name).collect();
        let after: Vec<_> = names.iter().map(|n| n.as_ptr()).collect();
        assert_eq!(before, after);
    }

    /// Funkcija sa `impl IntoIterator` prima kombi, niz i lanac.
    #[test]
    fn one_function_takes_them_all() {
        use three_forms::{Parcel, Van};
        fn weight<'a>(parcels: impl IntoIterator<Item = &'a Parcel>) -> usize {
            parcels.into_iter().map(|p| p.weight).sum()
        }
        let van = Van::new(slots!(three_forms, PAGE));
        assert_eq!(weight(&van), 12);
        assert_eq!(weight(van.iter().filter(|p| p.weight > 2)), 10);
        let mut depot: Vec<Parcel> = Vec::new();
        depot.extend(van);
        assert_eq!(weight(&depot), 12);
        assert_eq!(depot.len(), 3);
    }

    /// `Flatten` ne zna koliko je praznih, pa broj nije tačan unapred.
    #[test]
    fn size_hint_is_only_a_bound() {
        let van = three_forms::Van::new(slots!(three_forms, PAGE));
        assert_eq!(van.iter().size_hint(), (0, Some(5)));
        assert_eq!(van.iter().count(), 3);
        assert_eq!(van.iter().next_back().map(|p| p.weight), Some(2));
    }
}
