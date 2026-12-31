//! Test against a simple model: skup iz kog se bira slučajan član ima
//! grešku koju ručni test ne vidi. Slučajne operacije bez merila, pa uz
//! `BTreeSet` kao model i smanjivanje niza koji pada.
//!
//! Skup se priključi sa tri metode, a `check` radi ostalo:
//!
//! ```should_panic
//! use pat_model_tests::{by_hand::IdSet, model};
//!
//! #[derive(Default)]
//! struct Tested(IdSet);
//!
//! impl model::Ids for Tested {
//!     fn add(&mut self, id: u32) -> bool { self.0.add(id) }
//!     fn remove(&mut self, id: u32) -> bool { self.0.remove(id) }
//!     fn items(&self) -> &[u32] { self.0.items() }
//! }
//!
//! model::check::<Tested>(44, 10);
//! ```

pub mod by_hand;
pub mod model;
pub mod no_model;

#[cfg(test)]
mod tests {
    use super::model::{self, Ids, Op, check, failing_step, random_ops, shrink};
    use super::{by_hand, no_model};
    use Op::{Add, Remove};
    use std::collections::HashMap;
    use std::panic::catch_unwind;

    /// Isti skup kao na stranici, ali mu test vidi polja. `FIX` je popravka,
    /// a `YES` druga greška: `remove` uvek kaže da je nešto obrisao.
    #[derive(Default)]
    struct Own<const FIX: bool, const YES: bool> {
        items: Vec<u32>,
        place: HashMap<u32, usize>,
    }

    impl<const FIX: bool, const YES: bool> Own<FIX, YES> {
        fn add(&mut self, id: u32) -> bool {
            if self.place.contains_key(&id) {
                return false;
            }
            self.place.insert(id, self.items.len());
            self.items.push(id);
            true
        }

        fn remove(&mut self, id: u32) -> bool {
            let Some(at) = self.place.remove(&id) else {
                return YES;
            };
            self.items.swap_remove(at);
            if FIX && let Some(&moved) = self.items.get(at) {
                self.place.insert(moved, at);
            }
            true
        }

        fn items(&self) -> &[u32] {
            &self.items
        }

        /// Provera iznutra: mapa i niz govore isto.
        fn agrees(&self) -> bool {
            self.items.len() == self.place.len()
                && self
                    .place
                    .iter()
                    .all(|(id, &at)| self.items.get(at) == Some(id))
        }
    }

    macro_rules! tested {
        ($($name:ty),*) => {$(
            impl Ids for $name {
                fn add(&mut self, id: u32) -> bool {
                    <$name>::add(self, id)
                }
                fn remove(&mut self, id: u32) -> bool {
                    <$name>::remove(self, id)
                }
                fn items(&self) -> &[u32] {
                    <$name>::items(self)
                }
            }
            impl no_model::Ids for $name {
                fn add(&mut self, id: u32) -> bool {
                    <$name>::add(self, id)
                }
                fn remove(&mut self, id: u32) -> bool {
                    <$name>::remove(self, id)
                }
            }
        )*};
    }
    type Page = by_hand::IdSet;
    type Broken = Own<false, false>;
    type Fixed = Own<true, false>;
    type SaysYes = Own<true, true>;
    tested!(Page, Broken, Fixed, SaysYes);

    /// Od hiljadu semena, koliko ih pokaže grešku.
    fn found(hit: impl Fn(u32) -> bool) -> usize {
        (0..1000).filter(|&seed| hit(seed)).count()
    }

    fn with_model<S: Ids>(steps: usize, ids: u32) -> usize {
        found(|seed| failing_step::<S>(&random_ops(seed, steps, ids)).is_some())
    }

    fn without_model<S: no_model::Ids>(steps: usize) -> usize {
        found(|seed| catch_unwind(|| no_model::run::<S>(seed, steps)).is_err())
    }

    #[test]
    fn page_example() {
        let ops = random_ops(44, 10, 3);
        let first = [Add(3), Add(2), Add(2), Remove(1), Remove(3)];
        assert_eq!(ops[..5], first);
        assert_eq!(ops[5..], [Remove(1), Add(3), Remove(2), Add(3), Remove(1)]);
        // Bez modela svih deset operacija prođe.
        no_model::run::<Page>(44, 10);
        assert_eq!(failing_step::<Page>(&ops), Some(8));
        let least = [Add(3), Add(2), Remove(3), Remove(2)];
        assert_eq!(shrink::<Page>(ops[..8].to_vec()), least);
        let said = catch_unwind(|| check::<Page>(44, 10)).unwrap_err();
        assert_eq!(
            *said.downcast::<String>().unwrap(),
            "seme 44, najkraće: [Add(3), Add(2), Remove(3), Remove(2)]"
        );
    }

    /// Ostali primeri sa stranice: pad koji se vidi i bez modela, i seme
    /// koje ne nađe ništa iako greška postoji.
    #[test]
    fn other_presets() {
        assert!(catch_unwind(|| no_model::run::<Page>(3, 10)).is_err());
        assert_eq!(failing_step::<Page>(&random_ops(3, 10, 3)), Some(7));
        no_model::run::<Page>(1, 10);
        check::<Page>(1, 10);
    }

    /// Smanjen niz puca na drugi način nego početni: panikom.
    #[test]
    fn shrunk_run_panics() {
        let said = catch_unwind(|| {
            let mut set = Page::default();
            set.add(3);
            set.add(2);
            set.remove(3);
            set.remove(2);
        });
        assert_eq!(
            *said.unwrap_err().downcast::<String>().unwrap(),
            "swap_remove index (is 1) should be < len (is 1)"
        );
    }

    /// Svi nizovi određene dužine: broj onih koji pokazuju grešku.
    #[test]
    fn every_short_sequence() {
        let shown = |len: u32| {
            let run = |mut n: u32| {
                let mut one = || {
                    let d = n % 6;
                    n /= 6;
                    if d < 3 { Add(d + 1) } else { Remove(d - 2) }
                };
                (0..len).map(|_| one()).collect::<Vec<_>>()
            };
            (0..6u32.pow(len))
                .filter(|&n| failing_step::<Page>(&run(n)).is_some())
                .count()
        };
        assert_eq!([1, 2, 3, 4, 5].map(shown), [0, 0, 0, 6, 132]);
        assert_eq!((6u32.pow(4), 6u32.pow(5)), (1296, 7776));
        assert_eq!((1..=4).map(|k| 6u32.pow(k)).sum::<u32>(), 1554);
        assert_eq!(6u32.pow(10), 60_466_176);
    }

    /// Slika „Iz kog opsega se biraju brojevi“.
    #[test]
    fn range_of_ids_decides() {
        let got = [3, 30, 300, 1_000_000].map(|ids| with_model::<Page>(50, ids));
        assert_eq!(got, [990, 698, 24, 0]);
    }

    /// Koliko semena nađe grešku, sa modelom i bez njega.
    #[test]
    fn what_the_model_adds() {
        assert_eq!(
            (without_model::<Page>(10), with_model::<Page>(10, 3)),
            (150, 204)
        );
        assert_eq!(
            (without_model::<Page>(50), with_model::<Page>(50, 3)),
            (969, 990)
        );
        // Pogrešan odgovor nikad ne obori program.
        assert_eq!(
            (without_model::<SaysYes>(50), with_model::<SaysYes>(50, 3)),
            (0, 1000)
        );
    }

    /// Svako smanjivanje stigne do četiri, i ništa više ne može da ispadne.
    #[test]
    fn shrinking_reaches_four() {
        for seed in 0..1000 {
            let ops = random_ops(seed, 50, 3);
            if failing_step::<Page>(&ops).is_none() {
                continue;
            }
            let least = shrink::<Page>(ops);
            assert_eq!(least.len(), 4);
            for i in 0..4 {
                let mut fewer = least.clone();
                fewer.remove(i);
                assert_eq!(failing_step::<Page>(&fewer), None);
            }
        }
    }

    #[test]
    fn repaired_set_passes() {
        for seed in 0..1000 {
            model::check::<Fixed>(seed, 50);
        }
    }

    /// Slika „Kada greška nastane, a kada se vidi“.
    #[test]
    fn damage_comes_before_the_symptom() {
        let ops = [Add(1), Add(2), Remove(1), Add(3), Remove(2)];
        assert_eq!(failing_step::<Broken>(&ops), Some(5));
        assert_eq!(failing_step::<Page>(&ops), Some(5));
        let mut set = Broken::default();
        let inside = ops.map(|op| {
            match op {
                Add(id) => set.add(id),
                Remove(id) => set.remove(id),
            };
            set.agrees()
        });
        assert_eq!(inside, [true, true, false, false, false]);
        assert_eq!(set.items(), [2]);
    }

    /// Seme važi samo uz isti generator: sa jednim brojem više u opsegu
    /// isto seme daje druge operacije.
    #[test]
    fn a_seed_is_tied_to_the_generator() {
        assert_eq!(random_ops(44, 10, 3), random_ops(44, 10, 3));
        assert_ne!(random_ops(44, 10, 3), random_ops(44, 10, 4));
        let other = random_ops(44, 10, 4);
        assert_eq!(failing_step::<Page>(&other), None);
    }

    /// Preuzak opseg ima svoju cenu: skup nikad ne poraste.
    #[test]
    fn three_ids_never_grow() {
        let largest = |seed, ids| {
            let mut set = Fixed::default();
            let ops = random_ops(seed, 50, ids).into_iter();
            let sizes = ops.map(|op| {
                match op {
                    Add(id) => set.add(id),
                    Remove(id) => set.remove(id),
                };
                set.items().len()
            });
            sizes.max().unwrap()
        };
        assert!((0..1000).all(|seed| largest(seed, 3) <= 3));
        assert_eq!(found(|seed| largest(seed, 10) > 4), 987);
    }
}
