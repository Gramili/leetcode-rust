//! k-ti najmanji u opsegu i broj manjih od x, nad nizom koji se ne menja:
//! kopija i izbor, stablo po vrednosti sa spiskovima mesta, i wavelet tree.

pub mod copy;
pub mod tree;
pub mod wavelet;

/// Zajednički oblik, za testove i merenje.
pub trait RangeRank {
    fn make(items: &[u32]) -> Self;
    fn pick(&self, from: usize, to: usize, k: usize) -> Option<u32>;
    fn less(&self, from: usize, to: usize, x: u32) -> usize;
}

macro_rules! range_rank {
    ($($name:ty),*) => {$(
        impl RangeRank for $name {
            fn make(items: &[u32]) -> Self {
                Self::new(items)
            }
            fn pick(&self, from: usize, to: usize, k: usize) -> Option<u32> {
                self.kth(from, to, k)
            }
            fn less(&self, from: usize, to: usize, x: u32) -> usize {
                self.below(from, to, x)
            }
        }
    )*};
}
range_rank!(copy::Copy, tree::Tree, wavelet::Wavelet);

#[cfg(test)]
mod tests {
    use super::{RangeRank, copy::Copy, tree::Tree, wavelet::Wavelet};

    struct Random(u64);

    impl Random {
        fn below(&mut self, n: u64) -> u64 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 20) % n
        }
    }

    /// Merilo je ceo opseg uređen, bez ijednog od rešenja.
    fn check<T: RangeRank>(items: &[u32], from: usize, to: usize, extra: u32) {
        let mine = T::make(items);
        let mut sorted = items[from..to].to_vec();
        sorted.sort();
        for (k, v) in sorted.iter().enumerate() {
            assert_eq!(mine.pick(from, to, k), Some(*v), "{from}..{to} #{k}");
        }
        assert_eq!(mine.pick(from, to, sorted.len()), None);
        for x in sorted.iter().copied().chain([0, 1, extra, u32::MAX]) {
            let expected = sorted.iter().filter(|v| **v < x).count();
            assert_eq!(mine.less(from, to, x), expected, "{from}..{to} < {x}");
        }
    }

    #[test]
    fn same_as_sorted_range() {
        let mut random = Random(21);
        for n in [0_u64, 1, 2, 3, 5, 8, 13, 63, 64, 65, 128, 200] {
            for values in [1, 2, 5, 300, 1 << 32] {
                let items: Vec<u32> = (0..n).map(|_| random.below(values) as u32).collect();
                for _ in 0..12 {
                    let (a, b) = (random.below(n + 1), random.below(n + 1));
                    let (from, to) = (a.min(b) as usize, a.max(b) as usize);
                    let extra = random.below(values) as u32;
                    check::<Copy>(&items, from, to, extra);
                    check::<Tree>(&items, from, to, extra);
                    check::<Wavelet>(&items, from, to, extra);
                }
            }
        }
    }

    #[test]
    fn every_small_range() {
        let items = [3, 7, 3, 0, 5, 7, 7, 1, 2, 6, 3];
        for from in 0..=items.len() {
            for to in from..=items.len() {
                check::<Tree>(&items, from, to, 4);
                check::<Wavelet>(&items, from, to, 4);
            }
        }
    }

    /// Broj pojava je razlika dva pitanja „manjih od“.
    #[test]
    fn occurrences() {
        let items = [3, 7, 3, 0, 5, 7, 7, 1, 2, 6, 3];
        let tree = Wavelet::new(&items);
        for x in 0..=9 {
            let real = items[1..9].iter().filter(|v| **v == x).count();
            assert_eq!(tree.below(1, 9, x + 1) - tree.below(1, 9, x), real);
        }
    }

    /// Dug niz, protiv prolaza; brojači pre reči ovde već nisu mali.
    #[test]
    fn long_array() {
        let mut random = Random(5);
        let items: Vec<u32> = (0..50_000).map(|_| random.below(1 << 20) as u32).collect();
        let (copy, tree) = (Copy::new(&items), Tree::new(&items));
        let wavelet = Wavelet::new(&items);
        for _ in 0..300 {
            let (a, b) = (random.below(50_000) as usize, random.below(50_000) as usize);
            let (from, to) = (a.min(b), a.max(b) + 1);
            let k = random.below((to - from) as u64) as usize;
            let value = copy.kth(from, to, k);
            assert_eq!(tree.kth(from, to, k), value);
            assert_eq!(wavelet.kth(from, to, k), value);
            let x = random.below(1 << 20) as u32;
            assert_eq!(tree.below(from, to, x), copy.below(from, to, x));
            assert_eq!(wavelet.below(from, to, x), copy.below(from, to, x));
        }
    }

    /// Početni primer sa stranice: medijana, pa broj manjih od 5.
    #[test]
    fn page_example() {
        let items = [6, 2, 7, 3, 5, 1, 6, 4, 0, 3];
        fn run<T: RangeRank>(items: &[u32]) -> (Option<u32>, usize, Option<u32>) {
            let all = T::make(items);
            (all.pick(1, 8, 3), all.less(1, 8, 5), all.pick(4, 10, 0))
        }
        let expected = (Some(4), 4, Some(0));
        assert_eq!(run::<Copy>(&items), expected);
        assert_eq!(run::<Tree>(&items), expected);
        assert_eq!(run::<Wavelet>(&items), expected);
    }
}
