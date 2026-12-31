//! Uređen skup koji ume i „ko je k-ti po redu“, na tri načina: uređen niz,
//! stablo sa veličinama podstabala i treap. `sequence` je treap nad nizom, u
//! kom ključ i ne postoji: mesto elementa se računa iz veličina.

pub mod counted;
pub mod sorted;
pub mod treap;

/// Niz kao treap: premeštanje celog komada je nekoliko deljenja i spajanja.
pub mod sequence {
    struct Node<T> {
        value: T,
        priority: u32,
        size: u32,
        kids: [u32; 2],
    }

    /// Broj čvora je za jedan veći od mesta u `nodes`; 0 znači da ga nema.
    pub struct Sequence<T> {
        nodes: Vec<Node<T>>,
        root: u32,
    }

    impl<T> Sequence<T> {
        pub fn new(items: impl IntoIterator<Item = T>) -> Self {
            let mut all = Self {
                nodes: Vec::new(),
                root: 0,
            };
            let mut random = 0x92D6_8CA2_u32;
            for value in items {
                random ^= random << 13;
                random ^= random >> 17;
                random ^= random << 5;
                all.nodes.push(Node {
                    value,
                    priority: random,
                    size: 1,
                    kids: [0; 2],
                });
                all.root = all.merge(all.root, all.nodes.len() as u32);
            }
            all
        }

        pub fn len(&self) -> usize {
            self.size(self.root)
        }

        pub fn is_empty(&self) -> bool {
            self.root == 0
        }

        fn size(&self, at: u32) -> usize {
            match at {
                0 => 0,
                _ => self.nodes[at as usize - 1].size as usize,
            }
        }

        fn node(&mut self, at: u32) -> &mut Node<T> {
            &mut self.nodes[at as usize - 1]
        }

        fn recount(&mut self, at: u32) {
            let [left, right] = self.node(at).kids;
            self.node(at).size = (self.size(left) + self.size(right) + 1) as u32;
        }

        /// Prvih `count` elemenata, i ostatak.
        fn split(&mut self, at: u32, count: usize) -> [u32; 2] {
            if at == 0 {
                return [0, 0];
            }
            let [left, right] = self.node(at).kids;
            let before = self.size(left);
            let side = usize::from(count > before);
            let mut parts = match side {
                0 => self.split(left, count),
                _ => self.split(right, count - before - 1),
            };
            self.node(at).kids[side] = parts[1 - side];
            parts[1 - side] = at;
            self.recount(at);
            parts
        }

        fn merge(&mut self, left: u32, right: u32) -> u32 {
            if left == 0 || right == 0 {
                return left.max(right);
            }
            let top = if self.node(left).priority >= self.node(right).priority {
                let inner = self.node(left).kids[1];
                self.node(left).kids[1] = self.merge(inner, right);
                left
            } else {
                let inner = self.node(right).kids[0];
                self.node(right).kids[0] = self.merge(left, inner);
                right
            };
            self.recount(top);
            top
        }

        /// Komad `from..from + len` se iseče, a zatim ubaci tako da počinje
        /// na mestu `to` u nizu koji je ostao.
        pub fn move_range(&mut self, from: usize, len: usize, to: usize) {
            let [front, rest] = self.split(self.root, from);
            let [piece, back] = self.split(rest, len);
            let left = self.merge(front, back);
            let [front, back] = self.split(left, to);
            let front = self.merge(front, piece);
            self.root = self.merge(front, back);
        }

        pub fn get(&self, mut index: usize) -> Option<&T> {
            let mut at = self.root;
            while at != 0 {
                let node = &self.nodes[at as usize - 1];
                let before = self.size(node.kids[0]);
                if index == before {
                    return Some(&node.value);
                }
                let right = index > before;
                if right {
                    index -= before + 1;
                }
                at = node.kids[usize::from(right)];
            }
            None
        }
    }
}

/// Zajednički oblik, za testove i merenje.
pub trait RankedSet: Default {
    fn insert(&mut self, key: i32) -> bool;
    fn remove(&mut self, key: i32) -> bool;
    fn contains(&self, key: i32) -> bool;
    fn kth(&self, k: usize) -> Option<i32>;
    fn rank(&self, key: i32) -> usize;
    fn keys(&self) -> Vec<i32>;
}

macro_rules! ranked_set {
    ($($name:ty),*) => {$(
        impl RankedSet for $name {
            fn insert(&mut self, key: i32) -> bool {
                self.insert(key)
            }
            fn remove(&mut self, key: i32) -> bool {
                self.remove(key)
            }
            fn contains(&self, key: i32) -> bool {
                self.contains(key)
            }
            fn kth(&self, k: usize) -> Option<i32> {
                self.kth(k)
            }
            fn rank(&self, key: i32) -> usize {
                self.rank(key)
            }
            fn keys(&self) -> Vec<i32> {
                self.to_vec()
            }
        }
    )*};
}
ranked_set!(sorted::Sorted, counted::Counted, treap::Treap);

/// Merilo: uređen skup iz standardne biblioteke. Veličine podstabala nema,
/// pa se do k-tog ide obilaskom.
impl RankedSet for std::collections::BTreeSet<i32> {
    fn insert(&mut self, key: i32) -> bool {
        self.insert(key)
    }
    fn remove(&mut self, key: i32) -> bool {
        self.remove(&key)
    }
    fn contains(&self, key: i32) -> bool {
        self.contains(&key)
    }
    fn kth(&self, k: usize) -> Option<i32> {
        self.iter().nth(k).copied()
    }
    fn rank(&self, key: i32) -> usize {
        self.range(..key).count()
    }
    fn keys(&self) -> Vec<i32> {
        self.iter().copied().collect()
    }
}

#[cfg(test)]
mod tests {
    use super::{RankedSet, counted::Counted, sequence::Sequence, sorted::Sorted, treap::Treap};
    use std::collections::BTreeSet;

    struct Random(u64);

    impl Random {
        fn below(&mut self, n: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            ((self.0 >> 20) % n as u64) as usize
        }
    }

    fn against_std<S: RankedSet>(seed: u64, range: usize, steps: usize) {
        let mut random = Random(seed);
        let (mut mine, mut plain) = (S::default(), BTreeSet::new());
        for step in 0..steps {
            let key = random.below(range) as i32 - range as i32 / 2;
            match random.below(5) {
                // U drugoj polovini se više briše, pa se skup i isprazni.
                0..2 => assert_eq!(mine.insert(key), plain.insert(key)),
                2 if step < steps / 2 => assert_eq!(mine.insert(key), plain.insert(key)),
                2 | 3 => assert_eq!(mine.remove(key), plain.remove(&key)),
                _ => assert_eq!(mine.contains(key), plain.contains(&key)),
            }
            assert_eq!(mine.rank(key), plain.rank(key));
            let k = random.below(plain.len() + 2);
            assert_eq!(mine.kth(k), RankedSet::kth(&plain, k));
        }
        assert_eq!(mine.keys(), plain.keys());
    }

    #[test]
    fn same_as_std() {
        for seed in 1..=20 {
            for range in [1, 2, 8, 60, 1_000] {
                against_std::<Sorted>(seed, range, 2_000);
                against_std::<Counted>(seed, range, 2_000);
                against_std::<Treap>(seed, range, 2_000);
            }
        }
    }

    #[test]
    fn extreme_keys() {
        fn check<S: RankedSet>() {
            let mut set = S::default();
            assert_eq!((set.kth(0), set.rank(5)), (None, 0));
            assert!(!set.remove(0));
            for key in [i32::MAX, 0, i32::MIN] {
                assert!(set.insert(key));
                assert!(!set.insert(key));
            }
            assert_eq!(set.keys(), [i32::MIN, 0, i32::MAX]);
            assert_eq!(set.kth(2), Some(i32::MAX));
            assert_eq!(set.kth(3), None);
            for key in [0, i32::MAX, i32::MIN] {
                assert!(set.remove(key));
            }
            assert_eq!(set.kth(0), None);
        }
        check::<Sorted>();
        check::<Counted>();
        check::<Treap>();
    }

    /// Od važnosti se stablo gradi samo na jedan način: najvažniji je koren,
    /// a isto važi za obe strane.
    fn expected(row: &[(i32, u32)], depth: usize, out: &mut Vec<(i32, usize, u32)>) {
        let Some(top) = (0..row.len()).max_by_key(|&i| row[i].1) else {
            return;
        };
        expected(&row[..top], depth + 1, out);
        out.push((row[top].0, depth, row[top].1));
        expected(&row[top + 1..], depth + 1, out);
    }

    /// Posle svake izmene oblik je tačno onaj koji važnosti određuju, ma
    /// kojim redom su ključevi došli i otišli.
    #[test]
    fn shape_depends_only_on_priorities() {
        for seed in 1..=10 {
            let (mut random, mut treap) = (Random(seed), Treap::new());
            for _ in 0..400 {
                let key = random.below(80) as i32;
                if random.below(3) == 0 {
                    treap.remove(key);
                } else {
                    treap.insert(key);
                }
                let shape = treap.shape();
                let row: Vec<_> = shape.iter().map(|&(key, _, p)| (key, p)).collect();
                let mut only = Vec::new();
                expected(&row, 0, &mut only);
                assert_eq!(shape, only);
            }
        }
    }

    /// Uzlazan ulaz: obično stablo je lanac, a treap ostaje nizak. Prosečna
    /// dubina nasumičnog stabla je oko 2 · (1 + 1/2 + ... + 1/n) − 4.
    #[test]
    fn ascending_keys_stay_shallow() {
        let n = 100_000;
        let mut treap = Treap::new();
        for key in 0..n {
            treap.insert(key);
        }
        let shape = treap.shape();
        let total: usize = shape.iter().map(|&(_, depth, _)| depth).sum();
        let average = total as f64 / f64::from(n);
        let harmonic: f64 = (1..=n).map(|i| 1.0 / f64::from(i)).sum();
        assert!((average - (2.0 * harmonic - 4.0)).abs() < 1.5, "{average}");
        let height = shape.iter().map(|&(_, depth, _)| depth + 1).max();
        assert!(height.is_some_and(|h| h < 60), "{height:?}");
    }

    /// Ko unapred zna sve važnosti, može da pošalje ključeve tako da stablo
    /// ipak bude lanac. Zato u programu izloženom spolja seme nije stalno.
    #[test]
    fn known_priorities_can_be_abused() {
        let n = 1_000;
        let mut probe = Treap::new();
        for key in 0..n {
            probe.insert(key);
        }
        // Važnost dolaska broj i, pa njeno mesto među svima.
        let rolled: Vec<u32> = probe.shape().iter().map(|&(_, _, p)| p).collect();
        let place = |mine: u32| rolled.iter().filter(|&&other| other > mine).count();
        let mut treap = Treap::new();
        for &priority in &rolled {
            treap.insert(place(priority) as i32);
        }
        let height = treap.shape().iter().map(|&(_, depth, _)| depth + 1).max();
        assert_eq!(height, Some(1_000));
    }

    /// Stara mesta se koriste ponovo, pa memorija ne raste sa brojem izmena.
    #[test]
    fn freed_places_are_reused() {
        let mut treap = Treap::new();
        for key in 0..100 {
            treap.insert(key);
        }
        for key in 0..50_000 {
            assert!(treap.remove(key));
            assert!(treap.insert(key + 100));
        }
        assert_eq!(treap.len(), 100);
        assert_eq!(treap.places(), 101);
    }

    #[test]
    fn moving_a_piece() {
        let mut random = Random(9);
        for n in [1, 2, 5, 40] {
            let mut plain: Vec<usize> = (0..n).collect();
            let mut mine = Sequence::new(0..n);
            for _ in 0..500 {
                let from = random.below(n + 1);
                let len = random.below(n - from + 1);
                let to = random.below(n - len + 1);
                let piece: Vec<_> = plain.drain(from..from + len).collect();
                plain.splice(to..to, piece);
                mine.move_range(from, len, to);
                let now: Vec<_> = (0..n).map(|i| *mine.get(i).unwrap()).collect();
                assert_eq!(now, plain);
            }
            assert_eq!((mine.len(), mine.get(n)), (n, None));
        }
    }

    /// Početni primer sa stranice, i važnosti koje se na njoj vide.
    #[test]
    fn page_example() {
        fn run<S: RankedSet>() -> (Vec<i32>, Option<i32>) {
            let mut set = S::default();
            for key in [10, 20, 30, 40, 50, 60, 70, 80] {
                set.insert(key);
            }
            set.remove(20);
            set.insert(45);
            (set.keys(), set.kth(3))
        }
        let expected = (vec![10, 30, 40, 45, 50, 60, 70, 80], Some(45));
        assert_eq!(run::<Sorted>(), expected);
        assert_eq!(run::<Counted>(), expected);
        assert_eq!(run::<Treap>(), expected);
        let mut treap = Treap::new();
        for key in [10, 20, 30, 40, 50, 60, 70, 80] {
            treap.insert(key);
        }
        // Isti prikaz važnosti kao na stranici: od 0 do 999.
        let shown = |p: u32| (u64::from(p) * 1_000) >> 32;
        let shape = treap.shape();
        let shape: Vec<_> = shape.iter().map(|&(k, d, p)| (k, d, shown(p))).collect();
        let expected = [
            (10, 2, 168),
            (20, 1, 581),
            (30, 2, 480),
            (40, 3, 467),
            (50, 0, 822),
            (60, 2, 87),
            (70, 1, 314),
            (80, 2, 160),
        ];
        assert_eq!(shape, expected);
    }
}
