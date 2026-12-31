//! Najmanji u opsegu niza koji se ne menja, na četiri načina: prolaz,
//! segment tree, sparse table i blokovi sa malom tabelom. `disjoint` je
//! rođak koji radi i za zbir, za tab „Dublje“.

pub mod blocks;
pub mod scan;
pub mod sparse;
pub mod tree;

/// Tabela bez preklapanja: u redu k niz je podeljen na delove od 2^(k+1), a
/// uz svako mesto stoji zbir od njega do sredine svog dela, ili od sredine
/// do njega. Radi za svako spajanje kod kog zagrade ne menjaju rezultat.
pub mod disjoint {
    pub struct Sums {
        rows: Vec<Vec<i64>>,
    }

    impl Sums {
        pub fn new(items: &[i64]) -> Self {
            let mut rows = vec![items.to_vec()];
            let mut half = 2;
            while half < items.len() {
                let mut row = items.to_vec();
                for part in row.chunks_mut(2 * half) {
                    let mid = half.min(part.len());
                    for i in (1..mid).rev() {
                        part[i - 1] += part[i];
                    }
                    for i in mid + 1..part.len() {
                        part[i] += part[i - 1];
                    }
                }
                rows.push(row);
                half *= 2;
            }
            Self { rows }
        }

        /// Zbir od `from` do `to`, bez `to`.
        pub fn sum(&self, from: usize, to: usize) -> i64 {
            if from >= to {
                return 0;
            }
            let last = to - 1;
            if from == last {
                return self.rows[0][from];
            }
            // Najviši bit u kom se razlikuju kaže koja ih sredina razdvaja.
            let row = &self.rows[(from ^ last).ilog2() as usize];
            row[from] + row[last]
        }
    }
}

/// Zajednički oblik, za testove i merenje.
pub trait RangeMin {
    fn make(items: &[i32]) -> Self;
    fn ask(&self, from: usize, to: usize) -> Option<i32>;
}

macro_rules! range_min {
    ($($name:ty),*) => {$(
        impl RangeMin for $name {
            fn make(items: &[i32]) -> Self {
                Self::new(items)
            }
            #[inline]
            fn ask(&self, from: usize, to: usize) -> Option<i32> {
                self.min(from, to)
            }
        }
    )*};
}
range_min!(scan::Scan, tree::Tree, sparse::Sparse, blocks::Blocks);

#[cfg(test)]
mod tests {
    use super::{RangeMin, blocks::Blocks, disjoint::Sums, scan::Scan, sparse::Sparse, tree::Tree};

    struct Random(u64);

    impl Random {
        fn below(&mut self, n: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            ((self.0 >> 20) % n as u64) as usize
        }
        fn items(&mut self, n: usize, values: usize) -> Vec<i32> {
            (0..n)
                .map(|_| self.below(values) as i32 - values as i32 / 2)
                .collect()
        }
    }

    /// Prost model: petlja, bez ijednog od rešenja.
    fn model(items: &[i32], from: usize, to: usize) -> Option<i32> {
        let mut best = None;
        for &item in &items[from..to] {
            if best.is_none_or(|b| item < b) {
                best = Some(item);
            }
        }
        best
    }

    fn all_agree(items: &[i32], ranges: impl Iterator<Item = (usize, usize)>) {
        let (scan, tree) = (Scan::make(items), Tree::make(items));
        let (sparse, blocks) = (Sparse::make(items), Blocks::make(items));
        for (from, to) in ranges {
            let expected = model(items, from, to);
            assert_eq!(scan.ask(from, to), expected, "{from}..{to}");
            assert_eq!(tree.ask(from, to), expected, "{from}..{to}");
            assert_eq!(sparse.ask(from, to), expected, "{from}..{to}");
            assert_eq!(blocks.ask(from, to), expected, "{from}..{to}");
        }
    }

    /// Svaki opseg svakog niza do 140 elemenata: preko četiri bloka od 32,
    /// uz prazne opsege i sve ivice.
    #[test]
    fn every_range() {
        let mut random = Random(9);
        for n in 0..140 {
            for values in [2, 1_000_000] {
                let items = random.items(n, values);
                let ranges = (0..=n).flat_map(|from| (from..=n).map(move |to| (from, to)));
                all_agree(&items, ranges);
            }
        }
    }

    #[test]
    fn long_arrays() {
        let mut random = Random(4);
        for n in [1_000, 4_096, 100_003] {
            let items = random.items(n, 1 << 30);
            let ranges: Vec<_> = (0..2_000)
                .map(|_| {
                    let (a, b) = (random.below(n + 1), random.below(n + 1));
                    (a.min(b), a.max(b))
                })
                .collect();
            all_agree(&items, ranges.into_iter());
        }
        // Najveća moguća vrednost je i popuna u stablu, i sme da bude član.
        all_agree(
            &[i32::MAX, i32::MIN, i32::MAX],
            [(0, 1), (2, 3), (0, 3)].into_iter(),
        );
    }

    /// Dva komada uvek pokriju ceo opseg, i ništa van njega.
    #[test]
    fn two_pieces_cover() {
        for from in 0..70_usize {
            for to in from + 1..=70 {
                let piece = 1 << (to - from).ilog2();
                let second = to - piece;
                assert!(from + piece <= to && second >= from);
                assert!(second <= from + piece, "rupa u {from}..{to}");
            }
        }
    }

    /// Isti komadi sa sabiranjem: elementi u preklopu uđu dvaput.
    #[test]
    fn overlap_breaks_sums() {
        let items: Vec<i64> = (1..=64).collect();
        let sum = |from: usize, to: usize| items[from..to].iter().sum::<i64>();
        for from in 0..64_usize {
            for to in from + 1..=64 {
                let piece = 1 << (to - from).ilog2();
                let (end, start) = (from + piece, to - piece);
                let two = sum(from, end) + sum(start, to);
                assert_eq!(two, sum(from, to) + sum(start, end));
                // Preklop postoji uvek, jer je komad bar pola opsega; prazan
                // bi bio samo kad bi opseg bio tačno dva komada.
                assert!(start < end);
            }
        }
    }

    #[test]
    fn disjoint_table_sums() {
        let mut random = Random(6);
        for n in 0..70 {
            let items: Vec<i64> = random.items(n, 1000).into_iter().map(i64::from).collect();
            let table = Sums::new(&items);
            for from in 0..=n {
                for to in from..=n {
                    assert_eq!(table.sum(from, to), items[from..to].iter().sum::<i64>());
                }
            }
        }
    }

    /// Početni primer sa stranice.
    #[test]
    fn page_example() {
        let items = [42, 38, 45, 31, 36, 29, 40, 33, 47, 35];
        fn run<T: RangeMin>(items: &[i32]) -> Vec<Option<i32>> {
            let table = T::make(items);
            [(1, 8), (6, 10), (0, 4), (6, 7)]
                .map(|(a, b)| table.ask(a, b))
                .to_vec()
        }
        for out in [
            run::<Scan>(&items),
            run::<Tree>(&items),
            run::<Sparse>(&items),
            run::<Blocks>(&items),
        ] {
            assert_eq!(out, [Some(29), Some(33), Some(31), Some(40)]);
        }
    }
}
