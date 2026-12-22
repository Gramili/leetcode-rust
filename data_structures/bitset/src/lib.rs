//! Skup malih celih brojeva: `HashSet`, uređen `Vec`, bitset i zbijeni
//! blokovi po ideji Roaring bitmapa.

pub mod bitset;
pub mod chunked;
pub mod hashed;
pub mod sorted;

/// Zajednički oblik, za testove i merenje.
pub trait NumberSet {
    fn build(values: &[u32]) -> Self;
    fn contains(&self, value: u32) -> bool;
    fn intersect(&self, other: &Self) -> Self;
    fn union(&self, other: &Self) -> Self;
    fn values(&self) -> Vec<u32>;
}

macro_rules! number_set {
    ($($name:ty, $build:expr);*) => {$(
        impl NumberSet for $name {
            fn build(values: &[u32]) -> Self {
                $build(values)
            }
            fn contains(&self, value: u32) -> bool {
                self.contains(value)
            }
            fn intersect(&self, other: &Self) -> Self {
                self.intersect(other)
            }
            fn union(&self, other: &Self) -> Self {
                self.union(other)
            }
            fn values(&self) -> Vec<u32> {
                self.values()
            }
        }
    )*};
}
number_set!(
    hashed::Set, hashed::Set::from_values;
    sorted::Set, sorted::Set::from_values;
    bitset::Set, bitset::Set::from_values;
    chunked::Set, |values| chunked::Set::from_values(values, 16)
);

#[cfg(test)]
mod tests {
    use super::{NumberSet, bitset, chunked, hashed, sorted};
    use std::collections::BTreeSet;

    struct Random(u64);

    impl Random {
        fn below(&mut self, n: u32) -> u32 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            ((self.0 >> 11) % u64::from(n)) as u32
        }
    }

    fn check<S>(a: &[u32], b: &[u32], build: impl Fn(&[u32]) -> S)
    where
        S: NumberSet,
    {
        let (x, y) = (build(a), build(b));
        let (real_x, real_y): (BTreeSet<u32>, BTreeSet<u32>) =
            (a.iter().copied().collect(), b.iter().copied().collect());
        let both: Vec<u32> = real_x.intersection(&real_y).copied().collect();
        let any: Vec<u32> = real_x.union(&real_y).copied().collect();
        assert_eq!(x.values(), real_x.iter().copied().collect::<Vec<_>>());
        for (one, two) in [(&x, &y), (&y, &x)] {
            assert_eq!(one.intersect(two).values(), both);
            assert_eq!(one.union(two).values(), any);
        }
        // Rezultat je i sam ispravan skup, a ne samo spisak.
        let again = x.union(&y);
        assert_eq!(again.intersect(&y).values(), y.values());
        for &value in any.iter().take(300) {
            for near in [value.saturating_sub(1), value, value.saturating_add(1)] {
                assert_eq!(x.contains(near), real_x.contains(&near));
            }
        }
    }

    fn check_all(a: &[u32], b: &[u32]) {
        check(a, b, hashed::Set::from_values);
        check(a, b, sorted::Set::from_values);
        check(a, b, bitset::Set::from_values);
        for shift in [6, 9, 16] {
            check(a, b, |values| chunked::Set::from_values(values, shift));
        }
    }

    /// Početni primer sa stranice.
    const RED: [u32; 11] = [3, 5, 17, 40, 41, 42, 63, 64, 200, 322, 610];
    const STOCK: [u32; 11] = [5, 17, 18, 40, 42, 63, 90, 200, 201, 322, 330];

    #[test]
    fn page_example() {
        check_all(&RED, &STOCK);
        let set = bitset::Set::from_values;
        let (red, stock) = (set(&RED), set(&STOCK));
        let both = red.intersect(&stock);
        assert_eq!(both.values(), [5, 17, 40, 42, 63, 200, 322]);
        assert_eq!(red.union(&stock).len(), 15);
        // Prvi blok ima 7 brojeva, pa je u bitovima; ostali su spiskovi.
        assert_eq!(chunked::Set::from_values(&RED, 6).shapes(), (4, 1));
        assert_eq!(chunked::Set::from_values(&STOCK, 6).shapes(), (3, 1));
    }

    #[test]
    fn edges() {
        check_all(&[], &[]);
        check_all(&[], &[0]);
        check_all(&[63, 64, 127, 128], &[0, 64]);
        // Različite dužine: rep dužeg ostaje u uniji, sa obe strane.
        check_all(&[1], &[1, 1_000_000]);
        check_all(&(0..70_000).collect::<Vec<_>>(), &[69_999, 70_001]);
    }

    #[test]
    fn same_as_btreeset() {
        let mut random = Random(7);
        for range in [50, 1_000, 200_000] {
            for count in [3, 40, 900, 20_000] {
                for _ in 0..4 {
                    let a: Vec<u32> = (0..count).map(|_| random.below(range)).collect();
                    let less = random.below(count) + 1;
                    let b: Vec<u32> = (0..less).map(|_| random.below(range)).collect();
                    check_all(&a, &b);
                }
            }
        }
    }

    /// Skupovi sa brojem blizu najvećeg `u32` i dalje imaju male blokove.
    #[test]
    fn chunks_reach_the_top() {
        let high = [0, u32::MAX - 1, u32::MAX];
        for shift in [6, 16] {
            check(&high, &[u32::MAX], |v| chunked::Set::from_values(v, shift));
        }
        assert_eq!(chunked::Set::from_values(&high, 16).shapes(), (2, 0));
    }

    /// Prelom: 4.096 mesta po 2 B je 8 KB, isto kao bitovi za 65.536 mesta.
    #[test]
    fn shape_changes_at_the_limit() {
        let first = |n: u32| (0..n).map(|i| i * 16).collect::<Vec<_>>();
        let shapes = |n| chunked::Set::from_values(&first(n), 16).shapes();
        assert_eq!(shapes(4_096), (1, 0));
        let mut more = first(4_096);
        more.push(1);
        assert_eq!(chunked::Set::from_values(&more, 16).shapes(), (0, 1));
        assert_eq!(4_096 * size_of::<u16>(), 65_536 / 8);
        // Presek dva puna bloka koji postane kratak vraća se u spisak.
        let a = chunked::Set::from_values(&(0..10_000).collect::<Vec<_>>(), 16);
        let b = chunked::Set::from_values(&(9_000..20_000).collect::<Vec<_>>(), 16);
        assert_eq!(a.intersect(&b).shapes(), (1, 0));
    }

    #[test]
    fn insert_and_remove() {
        let mut set = bitset::Set::default();
        assert!(set.is_empty());
        assert!(set.insert(130) && !set.insert(130) && set.insert(2));
        set.remove(130);
        set.remove(5_000);
        assert_eq!((set.len(), set.values()), (1, vec![2]));
        assert!(!set.contains(130) && !set.contains(5_000));
    }
}
