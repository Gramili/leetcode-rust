//! Uređena mapa iz koje se čitaju opsezi, na tri načina: uređen niz, B-stablo
//! sa zapisima u svim čvorovima i B+ stablo sa zapisima samo u listovima.

pub mod b_plus_tree;
pub mod b_tree;
pub mod sorted_vec;

/// Širina čvora u merenju; na slici je 4.
pub const WIDTH: usize = 32;

/// Zajednički oblik, za testove i merenje.
pub trait OrderedMap: Default {
    fn put(&mut self, key: u32, value: u64) -> Option<u64>;
    fn find(&self, key: u32) -> Option<u64>;
    /// Prolaz po redu kroz ceo opseg, bez međurezultata.
    fn walk(&self, from: u32, to: u32, see: impl FnMut((u32, u64)));
}

macro_rules! ordered_map {
    ($walk:item) => {
        fn put(&mut self, key: u32, value: u64) -> Option<u64> {
            self.insert(key, value)
        }
        fn find(&self, key: u32) -> Option<u64> {
            self.get(key)
        }
        $walk
    };
}
impl OrderedMap for sorted_vec::SortedVec {
    ordered_map!(
        fn walk(&self, from: u32, to: u32, see: impl FnMut((u32, u64))) {
            let (keys, values) = self.range(from, to);
            let keys = keys.iter().copied();
            keys.zip(values.iter().copied()).for_each(see);
        }
    );
}
impl<const M: usize> OrderedMap for b_tree::BTree<M> {
    ordered_map!(
        fn walk(&self, from: u32, to: u32, see: impl FnMut((u32, u64))) {
            self.range(from, to).for_each(see);
        }
    );
}
impl<const M: usize> OrderedMap for b_plus_tree::BPlusTree<M> {
    ordered_map!(
        fn walk(&self, from: u32, to: u32, see: impl FnMut((u32, u64))) {
            self.range(from, to).for_each(see);
        }
    );
}

/// Merilo: uređena mapa iz standardne biblioteke.
impl OrderedMap for std::collections::BTreeMap<u32, u64> {
    fn put(&mut self, key: u32, value: u64) -> Option<u64> {
        self.insert(key, value)
    }
    fn find(&self, key: u32) -> Option<u64> {
        self.get(&key).copied()
    }
    fn walk(&self, from: u32, to: u32, mut see: impl FnMut((u32, u64))) {
        self.range(from..=to).for_each(|(k, v)| see((*k, *v)));
    }
}

#[cfg(test)]
mod tests {
    use super::OrderedMap;
    use super::{b_plus_tree::BPlusTree, b_tree::BTree, sorted_vec::SortedVec};
    use std::collections::BTreeMap;

    struct Random(u64);

    impl Random {
        fn below(&mut self, n: u32) -> u32 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            ((self.0 >> 20) % u64::from(n)) as u32
        }
    }

    fn walked<T: OrderedMap>(map: &T, from: u32, to: u32) -> Vec<(u32, u64)> {
        let mut out = Vec::new();
        map.walk(from, to, |item| out.push(item));
        out
    }

    /// Merilo je `BTreeMap`. Mali raspon ključeva pravi mnogo zamena.
    fn against_std<T: OrderedMap>() {
        let mut random = Random(0x9E37_79B9_7F4A_7C15);
        for span in [1, 5, 40, 500, 5_000, u32::MAX] {
            let (mut mine, mut std) = (T::default(), BTreeMap::new());
            for step in 0..2_000 {
                let key = random.below(span);
                assert_eq!(mine.put(key, step), std.insert(key, step));
                let key = random.below(span);
                assert_eq!(mine.find(key), std.get(&key).copied());
                if step % 8 == 0 {
                    let (a, b) = (random.below(span), random.below(span));
                    let (from, to) = (a.min(b), a.max(b));
                    assert_eq!(walked(&mine, from, to), walked(&std, from, to));
                }
            }
            assert_eq!(walked(&mine, 0, u32::MAX), walked(&std, 0, u32::MAX));
        }
    }

    #[test]
    fn same_as_std() {
        against_std::<SortedVec>();
        against_std::<BTree<4>>();
        against_std::<BTree<32>>();
        against_std::<BPlusTree<4>>();
        against_std::<BPlusTree<6>>();
        against_std::<BPlusTree<32>>();
    }

    /// Prazna mapa, krajnji ključevi, i opseg u kom nema ničega.
    fn edges<T: OrderedMap>() {
        let mut map = T::default();
        assert_eq!(map.find(0), None);
        assert_eq!(walked(&map, 0, u32::MAX), []);
        map.put(u32::MAX, 1);
        map.put(0, 2);
        assert_eq!(walked(&map, 0, u32::MAX), [(0, 2), (u32::MAX, 1)]);
        assert_eq!(walked(&map, 1, u32::MAX - 1), []);
        // Granice obrnutim redom ne vraćaju ništa.
        assert_eq!(walked(&map, 9, 3), []);
    }

    #[test]
    fn edge_cases() {
        edges::<SortedVec>();
        edges::<BTree<4>>();
        edges::<BPlusTree<4>>();
    }

    /// Svaki čvor sem korena je bar napola pun, a svaki putokaz je u trenutku
    /// nastanka prvi ključ svog desnog lista.
    fn shape<const M: usize>(keys: impl Iterator<Item = u32>) {
        let mut tree = BPlusTree::<M>::new();
        for key in keys {
            tree.insert(key, 0);
        }
        let levels = tree.levels();
        let (leaves, inner) = levels.split_last().unwrap();
        for (depth, row) in inner.iter().enumerate() {
            let least = if depth == 0 { 1 } else { M / 2 - 1 };
            assert!(row.iter().all(|keys| keys.len() >= least));
        }
        assert!(levels.len() == 1 || leaves.iter().all(|k| k.len() >= M / 2));
        let all: Vec<u32> = leaves.iter().flat_map(|k| k.iter().copied()).collect();
        assert!(all.is_sorted_by(|a, b| a < b));
        // Bez brisanja, svaki putokaz razdvaja dva susedna lista: levo su
        // manji, a desno nisu.
        for up in inner.iter().flatten().flat_map(|keys| keys.iter()) {
            let right = leaves.iter().find(|k| k[k.len() - 1] >= *up).unwrap();
            assert!(right[0] >= *up);
        }
        // Isti redosled preko veza između listova.
        assert_eq!(
            tree.range(0, u32::MAX).map(|e| e.0).collect::<Vec<_>>(),
            all
        );
    }

    #[test]
    fn half_full_and_linked() {
        let mut random = Random(77);
        for n in [1, 4, 5, 9, 100, 3_000] {
            shape::<4>(0..n);
            shape::<4>((0..n).rev());
            shape::<8>((0..n).map(|_| random.below(1 << 30)));
        }
    }

    #[test]
    fn remove_leaves_the_signpost() {
        let mut tree = BPlusTree::<4>::new();
        for key in [10, 20, 30, 40, 50] {
            tree.insert(key, u64::from(key));
        }
        assert_eq!(
            tree.levels(),
            [vec![&[30][..]], vec![&[10, 20], &[30, 40, 50]]]
        );
        assert_eq!(tree.remove(30), Some(30));
        // Zapisa 30 nema, a putokaz 30 i dalje ispravno deli levo i desno.
        assert_eq!(tree.get(30), None);
        assert_eq!(tree.levels(), [vec![&[30][..]], vec![&[10, 20], &[40, 50]]]);
        assert_eq!(tree.insert(30, 7), None);
        assert_eq!(tree.get(30), Some(7));
    }

    /// Brisanje sve do praznih listova, pa ponovno punjenje istog stabla.
    #[test]
    fn remove_same_as_std() {
        let mut random = Random(5);
        for span in [10, 300, 3_000] {
            let (mut mine, mut std) = (BPlusTree::<4>::new(), BTreeMap::new());
            for step in 0..20_000 {
                let key = random.below(span);
                // Talasi: prvo se uglavnom dodaje, pa uglavnom briše.
                let adding = step / 2_500 % 2 == 0;
                if random.below(10) < if adding { 8 } else { 1 } {
                    assert_eq!(mine.insert(key, step), std.insert(key, step));
                } else {
                    assert_eq!(mine.remove(key), std.remove(&key));
                }
                if step % 50 == 0 {
                    let from = random.below(span);
                    assert_eq!(walked(&mine, from, span), walked(&std, from, span));
                }
            }
            for key in 0..span {
                assert_eq!(mine.remove(key), std.remove(&key));
            }
            assert_eq!(walked(&mine, 0, u32::MAX), []);
        }
    }

    /// Početni primer sa stranice: vrednost je redni broj upisa.
    #[test]
    fn page_example() {
        fn run<T: OrderedMap>() -> Vec<(u32, u64)> {
            let mut map = T::default();
            let keys = [10, 20, 30, 40, 50, 60, 70, 80, 90, 15, 95];
            for (at, key) in keys.into_iter().enumerate() {
                map.put(key, at as u64);
            }
            walked(&map, 35, 85)
        }
        let expected = [(40, 3), (50, 4), (60, 5), (70, 6), (80, 7)];
        assert_eq!(run::<SortedVec>(), expected);
        assert_eq!(run::<BTree<4>>(), expected);
        assert_eq!(run::<BPlusTree<4>>(), expected);
    }
}
