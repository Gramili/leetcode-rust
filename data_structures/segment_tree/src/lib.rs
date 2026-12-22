//! Niz kome se menjaju celi opsezi, a traže se zbir, najmanji i najveći
//! nekog dela: običan niz, segment tree i segment tree sa odlaganjem.
//! `fenwick` služi za merenje, na poslu koji i Fenwick tree ume.
//!
//! Pitanje stablu sa odlaganjem menja stablo, pa mu treba `&mut`:
//!
//! ```compile_fail,E0596
//! let tree = ds_segment_tree::lazy::SegmentTree::new(&[5, 3, 8]);
//! tree.query(0, 2);
//! ```
//!
//! Isto stablo bez odlaganja odgovara i preko obične pozajmice:
//!
//! ```
//! let tree = ds_segment_tree::eager::EagerTree::new(&[5, 3, 8]);
//! assert_eq!(tree.query(0, 2).min, 3);
//! ```

pub mod eager;
pub mod lazy;
pub mod plain;

/// Fenwick tree za izmenu jednog elementa, i dva takva za izmenu opsega.
pub mod fenwick {
    pub struct Fenwick {
        tree: Vec<i64>,
    }

    impl Fenwick {
        pub fn new(items: &[i64]) -> Self {
            let mut tree = vec![0];
            tree.extend_from_slice(items);
            for i in 1..tree.len() {
                let wider = i + (i & i.wrapping_neg());
                if wider < tree.len() {
                    tree[wider] += tree[i];
                }
            }
            Self { tree }
        }

        pub fn add(&mut self, at: usize, delta: i64) {
            let mut i = at + 1;
            while i < self.tree.len() {
                self.tree[i] += delta;
                i += i & i.wrapping_neg();
            }
        }

        pub fn prefix(&self, count: usize) -> i64 {
            let (mut i, mut total) = (count, 0);
            while i > 0 {
                total += self.tree[i];
                i &= i - 1;
            }
            total
        }
    }

    /// Izmena opsega i zbir opsega. Dodavanje `d` od mesta `l` nadalje menja
    /// zbir prvih `k > l` elemenata za `d·k - d·l`: prvi sabirak čuva
    /// `slope`, a drugi `shift`.
    pub struct RangeFenwick {
        slope: Fenwick,
        shift: Fenwick,
    }

    impl RangeFenwick {
        pub fn new(items: &[i64]) -> Self {
            Self {
                slope: Fenwick::new(&vec![0; items.len()]),
                shift: Fenwick::new(items),
            }
        }

        pub fn change(&mut self, from: usize, to: usize, delta: i64) {
            // Za `to == len` nema šta da se vrati: petlja se ne izvrši.
            for (at, delta) in [(from, delta), (to, -delta)] {
                self.slope.add(at, delta);
                self.shift.add(at, -delta * at as i64);
            }
        }

        pub fn sum(&self, from: usize, to: usize) -> i64 {
            let prefix = |k| self.slope.prefix(k) * k as i64 + self.shift.prefix(k);
            prefix(to) - prefix(from)
        }
    }
}

/// Zajednički oblik, za testove i merenje.
pub trait RangeTool {
    fn make(items: &[i64]) -> Self;
    fn change(&mut self, from: usize, to: usize, delta: i64);
    fn sum(&mut self, from: usize, to: usize) -> i64;
    /// `None` za prazan deo.
    fn min(&mut self, from: usize, to: usize) -> Option<i64>;
    fn max(&mut self, from: usize, to: usize) -> Option<i64>;
}

impl RangeTool for plain::Plain {
    fn make(items: &[i64]) -> Self {
        Self::new(items)
    }
    fn change(&mut self, from: usize, to: usize, delta: i64) {
        self.change(from, to, delta);
    }
    fn sum(&mut self, from: usize, to: usize) -> i64 {
        plain::Plain::sum(self, from, to)
    }
    fn min(&mut self, from: usize, to: usize) -> Option<i64> {
        plain::Plain::min(self, from, to)
    }
    fn max(&mut self, from: usize, to: usize) -> Option<i64> {
        plain::Plain::max(self, from, to)
    }
}

macro_rules! range_tool {
    ($($name:ty),*) => {$(
        impl RangeTool for $name {
            fn make(items: &[i64]) -> Self {
                Self::new(items)
            }
            fn change(&mut self, from: usize, to: usize, delta: i64) {
                self.change(from, to, delta);
            }
            fn sum(&mut self, from: usize, to: usize) -> i64 {
                self.query(from, to).sum
            }
            fn min(&mut self, from: usize, to: usize) -> Option<i64> {
                let part = self.query(from, to);
                (from < to).then_some(part.min)
            }
            fn max(&mut self, from: usize, to: usize) -> Option<i64> {
                let part = self.query(from, to);
                (from < to).then_some(part.max)
            }
        }
    )*};
}
range_tool!(eager::EagerTree, lazy::SegmentTree);

#[cfg(test)]
mod tests {
    use super::{RangeTool, eager::EagerTree, fenwick, lazy, lazy::SegmentTree, plain::Plain};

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
        fn range(&mut self, n: usize) -> (usize, usize) {
            let (a, b) = (self.below(n + 1), self.below(n + 1));
            (a.min(b), a.max(b))
        }
    }

    /// Merilo je običan `Vec` i metode iteratora.
    fn against_vec<S: RangeTool>(seed: u64, n: usize) {
        let mut random = Random(seed);
        let mut items: Vec<i64> = (0..n).map(|_| random.value()).collect();
        let mut mine = S::make(&items);
        for step in 0..600 {
            let ((from, to), delta) = (random.range(n), random.value());
            // Nekoliko izmena zaredom, da se dugovi i nagomilaju.
            mine.change(from, to, delta);
            items[from..to].iter_mut().for_each(|item| *item += delta);
            if step % 3 != 0 {
                continue;
            }
            let (from, to) = random.range(n);
            let part = &items[from..to];
            assert_eq!(mine.sum(from, to), part.iter().sum::<i64>());
            assert_eq!(mine.min(from, to), part.iter().copied().min());
            assert_eq!(mine.max(from, to), part.iter().copied().max());
        }
        for (i, &item) in items.iter().enumerate() {
            assert_eq!(mine.sum(i, i + 1), item);
            assert_eq!(mine.min(i, i), None);
        }
    }

    #[test]
    fn same_as_vec() {
        for seed in 1..=10 {
            for n in [1, 2, 3, 7, 8, 9, 31, 64, 100, 1_000] {
                against_vec::<Plain>(seed, n);
                against_vec::<EagerTree>(seed, n);
                against_vec::<SegmentTree>(seed, n);
            }
        }
    }

    /// Dva Fenwick tree-a daju isti zbir i kad se menjaju celi opsezi.
    #[test]
    fn two_fenwick_trees_do_ranges() {
        let mut random = Random(5);
        for n in [1, 2, 7, 64, 100] {
            let mut items: Vec<i64> = (0..n).map(|_| random.value()).collect();
            let mut two = fenwick::RangeFenwick::new(&items);
            for _ in 0..500 {
                let ((from, to), delta) = (random.range(n), random.value());
                two.change(from, to, delta);
                items[from..to].iter_mut().for_each(|item| *item += delta);
                let (from, to) = random.range(n);
                assert_eq!(two.sum(from, to), items[from..to].iter().sum::<i64>());
            }
        }
    }

    #[test]
    fn empty() {
        let (mut plain, mut eager) = (Plain::new(&[]), EagerTree::new(&[]));
        let mut lazy = SegmentTree::new(&[]);
        plain.change(0, 0, 1);
        eager.change(0, 0, 1);
        lazy.change(0, 0, 1);
        assert_eq!(lazy.query(0, 0), lazy::Part::EMPTY);
        assert_eq!(RangeTool::min(&mut eager, 0, 0), None);
        assert_eq!(plain.sum(0, 0), 0);
    }

    #[test]
    #[should_panic = "opseg van niza"]
    fn out_of_range() {
        SegmentTree::new(&[1, 2]).query(0, 3);
    }

    /// Koliko delova opseg uzme i koliko čvorova usput poseti, po nivoima.
    fn walk(level: usize, lo: usize, hi: usize, range: (usize, usize), seen: &mut Vec<[usize; 2]>) {
        if seen.len() == level {
            seen.push([0, 0]);
        }
        seen[level][1] += 1;
        if range.0 <= lo && hi <= range.1 {
            seen[level][0] += 1;
            return;
        }
        let mid = lo + (hi - lo) / 2;
        if range.0 < mid {
            walk(level + 1, lo, mid, range, seen);
        }
        if range.1 > mid {
            walk(level + 1, mid, hi, range, seen);
        }
    }

    /// Tvrdnja sa stranice: na svakom nivou se uzmu najviše dva dela, a
    /// poseti najviše četiri čvora.
    #[test]
    fn two_parts_per_level() {
        for n in 1..=70 {
            for from in 0..n {
                for to in from + 1..=n {
                    let mut seen = Vec::new();
                    walk(0, 0, n, (from, to), &mut seen);
                    assert!(seen.iter().all(|&[taken, met]| taken <= 2 && met <= 4));
                }
            }
        }
        // Milion elemenata, opseg bez prvog i poslednjeg: 21 nivo, 37 delova
        // i 75 posećenih čvorova.
        let mut seen = Vec::new();
        walk(0, 0, 1_000_000, (1, 999_999), &mut seen);
        let parts: usize = seen.iter().map(|level| level[0]).sum();
        let met: usize = seen.iter().map(|level| level[1]).sum();
        assert_eq!((seen.len(), parts, met), (21, 37, 75));
    }

    #[test]
    fn sizes() {
        assert_eq!(size_of::<lazy::Part>(), 24);
        // Čvor sa dugom je 32 bajta, dakle 2n - 1 čvorova je oko 64 bajta
        // po elementu, osam puta više od samog niza.
        assert_eq!(size_of::<lazy::Part>() + size_of::<i64>(), 32);
    }

    /// Isti najmanji za prvih 4 i za prvih 7, a za deo između dva odgovora:
    /// iz prefiksa se najmanji ne može dobiti.
    #[test]
    fn prefixes_do_not_give_the_minimum() {
        let prefix = |a: &[i64], n: usize| a[..n].iter().copied().min();
        let (a, b) = ([1, 6, 4, 7, 5, 9, 8], [1, 6, 4, 7, 2, 9, 8]);
        for n in 1..=7 {
            assert_eq!(prefix(&a, n), prefix(&b, n));
        }
        assert_ne!(a[4..].iter().min(), b[4..].iter().min());
    }

    /// Početni primer sa stranice.
    #[test]
    fn page_example() {
        fn run<S: RangeTool>() -> [i64; 4] {
            let mut rooms = S::make(&[5, 3, 8, 2, 6, 4, 7, 9]);
            let before = rooms.min(4, 7).unwrap();
            rooms.change(1, 8, -1);
            let after = rooms.min(4, 7).unwrap();
            rooms.change(2, 6, 3);
            let (sum, max) = (rooms.sum(3, 7), rooms.max(0, 8).unwrap());
            [before, after, sum, max]
        }
        let expected = [4, 3, 24, 10];
        assert_eq!(run::<Plain>(), expected);
        assert_eq!(run::<EagerTree>(), expected);
        assert_eq!(run::<SegmentTree>(), expected);
    }
}
