//! Skup brojeva `u32` čiji delovi liče na različite stvari: negde redak,
//! negde gust, negde uzastopan. Bitset, spisak opsega i Roaring bitmap.
//! `plain` su uređen `Vec` i `HashSet`, za merenje.
//!
//! Komad ne može da bude veći od 65.536, jer mesto u njemu mora da stane u
//! `u16`; to se vidi pri prevođenju:
//! ```compile_fail,E0080
//! use ds_roaring_bitmap::roaring::Set;
//! Set::<17>::from_sorted(&[1]);
//! ```

pub mod bitset;
pub mod ranges;
pub mod roaring;

/// Dva skupa bez posebne strukture. Scene su im na stranici Bitset.
pub mod plain {
    use std::collections::HashSet;

    pub struct Sorted(pub Vec<u32>);
    pub struct Hashed(pub HashSet<u32>);

    impl Sorted {
        pub fn intersect(&self, other: &Self) -> Self {
            let (a, b) = (&self.0, &other.0);
            let (mut i, mut j, mut out) = (0, 0, Vec::new());
            while i < a.len() && j < b.len() {
                let (x, y) = (a[i], b[j]);
                if x == y {
                    out.push(x);
                }
                i += usize::from(x <= y);
                j += usize::from(y <= x);
            }
            Self(out)
        }
    }
}

/// Zajednički oblik, za testove i merenje.
pub trait NumberSet {
    /// Od uređenih brojeva, bez ponavljanja.
    fn build(values: &[u32]) -> Self;
    fn add(&mut self, value: u32) -> bool;
    fn has(&self, value: u32) -> bool;
    fn both(&self, other: &Self) -> Self;
    fn list(&self) -> Vec<u32>;
}

macro_rules! number_set {
    ($($name:ty),*) => {$(
        impl NumberSet for $name {
            fn build(values: &[u32]) -> Self {
                Self::from_sorted(values)
            }
            fn add(&mut self, value: u32) -> bool {
                self.insert(value)
            }
            fn has(&self, value: u32) -> bool {
                self.contains(value)
            }
            fn both(&self, other: &Self) -> Self {
                self.intersect(other)
            }
            fn list(&self) -> Vec<u32> {
                self.values()
            }
        }
    )*};
}
number_set!(
    bitset::Set,
    ranges::Set,
    roaring::Set,
    roaring::Set<6>,
    roaring::Set<7>,
    roaring::Set<10>
);

impl NumberSet for plain::Sorted {
    fn build(values: &[u32]) -> Self {
        Self(values.to_vec())
    }
    fn add(&mut self, value: u32) -> bool {
        let at = self.0.partition_point(|&other| other < value);
        let new = self.0.get(at) != Some(&value);
        if new {
            self.0.insert(at, value);
        }
        new
    }
    fn has(&self, value: u32) -> bool {
        self.0.binary_search(&value).is_ok()
    }
    fn both(&self, other: &Self) -> Self {
        self.intersect(other)
    }
    fn list(&self) -> Vec<u32> {
        self.0.clone()
    }
}

impl NumberSet for plain::Hashed {
    fn build(values: &[u32]) -> Self {
        Self(values.iter().copied().collect())
    }
    fn add(&mut self, value: u32) -> bool {
        self.0.insert(value)
    }
    fn has(&self, value: u32) -> bool {
        self.0.contains(&value)
    }
    fn both(&self, other: &Self) -> Self {
        // `intersection` sam prolazi kroz manji skup, a pita veći.
        Self(self.0.intersection(&other.0).copied().collect())
    }
    fn list(&self) -> Vec<u32> {
        let mut values: Vec<u32> = self.0.iter().copied().collect();
        values.sort_unstable();
        values
    }
}

#[cfg(test)]
mod tests {
    use super::plain::{Hashed, Sorted};
    use super::{NumberSet, bitset, ranges, roaring};
    use std::collections::BTreeSet;

    struct Random(u64);

    impl Random {
        fn below(&mut self, n: u32) -> u32 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            ((self.0 >> 20) % u64::from(n)) as u32
        }
    }

    /// Skup sa retkim, gustim i uzastopnim delovima, u rasponu `range`.
    fn mixed(random: &mut Random, range: u32) -> BTreeSet<u32> {
        let mut set = BTreeSet::new();
        for _ in 0..random.below(8) {
            let first = random.below(range);
            let last = (first + random.below(range / 3 + 1)).min(range - 1);
            match random.below(3) {
                0 => (0..6).for_each(|_| _ = set.insert(random.below(range))),
                1 => set.extend((first..=last).filter(|_| random.below(3) == 0)),
                _ => set.extend(first..=last),
            }
        }
        set
    }

    fn list(set: &BTreeSet<u32>) -> Vec<u32> {
        set.iter().copied().collect()
    }

    /// Merilo je `BTreeSet`.
    fn against_btree<S: NumberSet>(seed: u64, range: u32) {
        let mut random = Random(seed);
        let (mut a, b) = (mixed(&mut random, range), mixed(&mut random, range));
        let (mut mine, other) = (S::build(&list(&a)), S::build(&list(&b)));
        assert_eq!(other.list(), list(&b));
        for value in 0..range {
            assert_eq!(mine.has(value), a.contains(&value));
        }
        for turn in 0..150 {
            let both: Vec<u32> = a.intersection(&b).copied().collect();
            assert_eq!(mine.both(&other).list(), both);
            assert_eq!(other.both(&mine).list(), both);
            // Dodaje se i nasumično, i redom od nekog mesta.
            let start = random.below(range);
            for value in start..(start + 1 + turn % 9).min(range) {
                assert_eq!(mine.add(value), a.insert(value));
            }
        }
        assert_eq!(mine.list(), list(&a));
    }

    #[test]
    fn same_as_btree_set() {
        for seed in 1..=25 {
            for range in [40, 300, 1_500] {
                against_btree::<bitset::Set>(seed, range);
                against_btree::<ranges::Set>(seed, range);
                against_btree::<roaring::Set<6>>(seed, range);
                against_btree::<roaring::Set<7>>(seed, range);
                against_btree::<roaring::Set<10>>(seed, range);
                against_btree::<Sorted>(seed, range);
                against_btree::<Hashed>(seed, range);
            }
        }
    }

    /// Pravi komadi od 65.536, preko granica komada i do najvećeg broja.
    #[test]
    fn full_size_chunks() {
        for seed in 1..=30 {
            let mut random = Random(seed);
            let make = |random: &mut Random| {
                let mut set = mixed(random, 300_000);
                set.extend([65_535, 65_536, u32::MAX - 1, u32::MAX]);
                set
            };
            let (a, b) = (make(&mut random), make(&mut random));
            let mine: roaring::Set = roaring::Set::from_sorted(&list(&a));
            let other = roaring::Set::from_sorted(&list(&b));
            let both: Vec<u32> = a.intersection(&b).copied().collect();
            assert_eq!(mine.intersect(&other).values(), both);
            let spans = ranges::Set::from_sorted(&list(&a));
            assert_eq!(
                spans
                    .intersect(&ranges::Set::from_sorted(&list(&b)))
                    .values(),
                both
            );
            assert_eq!(mine.values(), list(&a));
            assert!(mine.contains(u32::MAX) && !mine.contains(u32::MAX - 2));
        }
    }

    /// Spisak i bitovi se izjednače na 4.096 članova: oba 8.192 bajta.
    #[test]
    fn list_becomes_bits_after_4096() {
        let mut set: roaring::Set = roaring::Set::from_sorted(&[]);
        (0..4_096).for_each(|k| _ = set.insert(k * 3));
        assert_eq!((set.shapes(), set.bytes()), ([1, 0, 0], 8_192));
        set.insert(1);
        assert_eq!((set.shapes(), set.bytes()), ([0, 1, 0], 8_192));
        (0..65_536).for_each(|k| _ = set.insert(k));
        assert_eq!(set.bytes(), 8_192);
    }

    /// Opsezi vrede do 2.047: sledeći bi bio veliki kao bitovi.
    #[test]
    fn runs_up_to_2047() {
        let pairs = |count: u32| -> Vec<u32> {
            let runs = (0..count).map(|k| k * 32);
            runs.flat_map(|first| first..first + 4).collect()
        };
        let set: roaring::Set = roaring::Set::from_sorted(&pairs(2_047));
        assert_eq!((set.shapes(), set.bytes()), ([0, 0, 1], 8_188));
        let set: roaring::Set = roaring::Set::from_sorted(&pairs(2_048));
        assert_eq!((set.shapes(), set.bytes()), ([0, 1, 0], 8_192));
        // Ceo komad je jedan opseg; par uzastopnih je i dalje spisak.
        let all: Vec<u32> = (0..65_536).collect();
        let set: roaring::Set = roaring::Set::from_sorted(&all);
        assert_eq!((set.shapes(), set.bytes()), ([0, 0, 1], 4));
        let set: roaring::Set = roaring::Set::from_sorted(&[7, 8]);
        assert_eq!((set.shapes(), set.bytes()), ([1, 0, 0], 4));
    }

    /// Dodat broj spoji dva opsega u jedan.
    #[test]
    fn insert_joins_runs() {
        let values: Vec<u32> = (0..100).filter(|&x| x != 50).collect();
        let mut set: roaring::Set = roaring::Set::from_sorted(&values);
        assert_eq!(set.bytes(), 8);
        assert!(set.insert(50) && !set.insert(50));
        assert_eq!((set.shapes(), set.bytes()), ([0, 0, 1], 4));
        let mut spans = ranges::Set::from_sorted(&values);
        spans.insert(50);
        assert_eq!(spans.bytes(), 8);
    }

    /// Početni primer sa stranice: komad ima 128 mesta, pa su bitovi 16
    /// bajtova. Prvi komad je redak, drugi gust, a treći uzastopan.
    #[test]
    fn page_example() {
        let first: Vec<u32> = [3, 40, 41, 90]
            .into_iter()
            .chain((128..200).step_by(3))
            .chain(256..=350)
            .collect();
        let second: Vec<u32> = (30..=100)
            .chain(140..=180)
            .chain((300..384).step_by(4))
            .collect();
        let want: Vec<u32> = [40, 41, 90]
            .into_iter()
            .chain((128..200).step_by(3).filter(|x| (140..=180).contains(x)))
            .chain((300..=350).step_by(4))
            .collect();
        fn run<S: NumberSet>(a: &[u32], b: &[u32]) -> Vec<u32> {
            S::build(a).both(&S::build(b)).list()
        }
        assert_eq!(run::<bitset::Set>(&first, &second), want);
        assert_eq!(run::<ranges::Set>(&first, &second), want);
        assert_eq!(run::<roaring::Set<7>>(&first, &second), want);
        let a: roaring::Set<7> = roaring::Set::from_sorted(&first);
        let b: roaring::Set<7> = roaring::Set::from_sorted(&second);
        assert_eq!((a.shapes(), a.bytes()), ([1, 1, 1], 8 + 16 + 4));
        assert_eq!((b.shapes(), b.bytes()), ([0, 1, 2], 4 + 4 + 16));
    }
}
