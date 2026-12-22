//! Zbir dela niza koji se menja, na tri načina: običan niz, prefiksni
//! zbirovi i Fenwick tree. `segment` je segmentno stablo, za merenje.

pub mod fenwick;
pub mod plain;
pub mod prefix;

/// Segmentno stablo u nizu: element i je na mestu n + i, a čvor k je zbir
/// čvorova 2k i 2k + 1.
pub mod segment {
    pub struct Segments {
        tree: Vec<i64>,
    }

    impl Segments {
        pub fn new(items: &[i64]) -> Self {
            let n = items.len();
            let mut tree = vec![0; n];
            tree.extend_from_slice(items);
            for k in (1..n).rev() {
                tree[k] = tree[2 * k] + tree[2 * k + 1];
            }
            Self { tree }
        }

        pub fn add(&mut self, at: usize, delta: i64) {
            let mut k = at + self.tree.len() / 2;
            while k > 0 {
                self.tree[k] += delta;
                k /= 2;
            }
        }

        pub fn sum(&self, from: usize, to: usize) -> i64 {
            let n = self.tree.len() / 2;
            let (mut lo, mut hi, mut total) = (from + n, to + n, 0);
            while lo < hi {
                if lo % 2 == 1 {
                    total += self.tree[lo];
                    lo += 1;
                }
                if hi % 2 == 1 {
                    hi -= 1;
                    total += self.tree[hi];
                }
                lo /= 2;
                hi /= 2;
            }
            total
        }
    }
}

/// Zajednički oblik, za testove i merenje.
pub trait RangeSum {
    fn make(items: &[i64]) -> Self;
    fn change(&mut self, at: usize, delta: i64);
    fn total(&self, from: usize, to: usize) -> i64;
}

macro_rules! range_sum {
    ($($name:ty),*) => {$(
        impl RangeSum for $name {
            fn make(items: &[i64]) -> Self {
                Self::new(items)
            }
            fn change(&mut self, at: usize, delta: i64) {
                self.add(at, delta);
            }
            fn total(&self, from: usize, to: usize) -> i64 {
                self.sum(from, to)
            }
        }
    )*};
}
range_sum!(
    plain::Sums,
    prefix::Sums,
    fenwick::Fenwick,
    segment::Segments
);

#[cfg(test)]
mod tests {
    use super::{RangeSum, fenwick::Fenwick, plain, prefix, segment::Segments};

    struct Random(u64);

    impl Random {
        fn below(&mut self, n: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            ((self.0 >> 20) % n as u64) as usize
        }
        fn value(&mut self) -> i64 {
            self.below(2_000_001) as i64 - 1_000_000
        }
    }

    /// Merilo je običan niz brojeva i njegov zbir.
    fn against_vec<S: RangeSum>(seed: u64, n: usize) {
        let mut random = Random(seed);
        let mut items: Vec<i64> = (0..n).map(|_| random.value()).collect();
        let mut mine = S::make(&items);
        for _ in 0..1_500 {
            let (at, delta) = (random.below(n), random.value());
            mine.change(at, delta);
            items[at] += delta;
            let (a, b) = (random.below(n + 1), random.below(n + 1));
            let (from, to) = (a.min(b), a.max(b));
            let expected: i64 = items[from..to].iter().sum();
            assert_eq!(mine.total(from, to), expected, "{from}..{to}");
        }
        // Svaki prefiks i svaki pojedinačan element, do samih krajeva.
        for i in 0..n {
            assert_eq!(mine.total(i, i + 1), items[i]);
            assert_eq!(mine.total(0, i + 1), items[..=i].iter().sum::<i64>());
            assert_eq!(mine.total(i, i), 0);
        }
    }

    #[test]
    fn same_as_vec() {
        for seed in 1..=10 {
            for n in [1, 2, 3, 7, 8, 9, 31, 64, 100, 1_000] {
                against_vec::<plain::Sums>(seed, n);
                against_vec::<prefix::Sums>(seed, n);
                against_vec::<Fenwick>(seed, n);
                against_vec::<Segments>(seed, n);
            }
        }
    }

    #[test]
    fn empty() {
        assert_eq!(Fenwick::new(&[]).sum(0, 0), 0);
        assert_eq!(prefix::Sums::new(&[]).sum(0, 0), 0);
        assert_eq!(plain::Sums::new(&[]).sum(0, 0), 0);
    }

    /// Pravljenje u O(n) daje isto što i dodavanje elemenata jednog po jednog.
    #[test]
    fn built_at_once_or_one_by_one() {
        let mut random = Random(9);
        for n in 1..200 {
            let items: Vec<i64> = (0..n).map(|_| random.value()).collect();
            let (once, mut slow) = (Fenwick::new(&items), Fenwick::new(&vec![0; n]));
            for (at, &item) in items.iter().enumerate() {
                slow.add(at, item);
            }
            for count in 0..=n {
                assert_eq!(once.prefix(count), slow.prefix(count));
            }
        }
    }

    /// Tvrdnje sa stranice o bitovima: zbir ima onoliko koraka koliko broj
    /// ima jedinica, a izmena najviše jedan više nego što je log2 n. Polja
    /// koja zbir pročita pokriju svaki element prefiksa tačno jednom.
    #[test]
    fn steps_and_coverage() {
        let n = 1_024usize;
        let low = |i: usize| i & i.wrapping_neg();
        for count in 0..=n {
            let (mut i, mut steps, mut seen) = (count, 0, vec![0; n]);
            while i > 0 {
                seen[i - low(i)..i].iter_mut().for_each(|times| *times += 1);
                i -= low(i);
                steps += 1;
            }
            assert_eq!(steps, count.count_ones());
            assert!(
                seen.iter()
                    .enumerate()
                    .all(|(x, &t)| t == usize::from(x < count))
            );
        }
        for at in 0..n {
            let (mut i, mut path) = (at + 1, Vec::new());
            while i <= n {
                path.push(i);
                i += low(i);
            }
            assert!(path.len() <= 11);
            // Na putu izmene su baš sva polja koja pokrivaju taj element.
            let cover = (1..=n).filter(|&i| i - low(i) <= at && at < i);
            assert!(cover.eq(path));
        }
    }

    /// Početni primer sa stranice.
    #[test]
    fn page_example() {
        fn run<S: RangeSum>() -> [i64; 3] {
            let mut sums = S::make(&[5, 3, 8, 2, 6, 1, 4, 7, 9, 2]);
            let first = sums.total(0, 7);
            sums.change(2, 10);
            let second = sums.total(0, 7);
            sums.change(5, -1);
            [first, second, sums.total(3, 9)]
        }
        for sums in [
            run::<plain::Sums>(),
            run::<prefix::Sums>(),
            run::<Fenwick>(),
        ] {
            assert_eq!(sums, [29, 39, 28]);
        }
    }
}
