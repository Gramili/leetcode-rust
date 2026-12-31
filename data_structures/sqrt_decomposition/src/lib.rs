//! Koliko ih je u opsegu manjih od x, uz izmene elemenata, na tri načina:
//! prolaz, blokovi uređeni iznutra i stablo uređenih delova.

pub mod blocks;
pub mod scan;
pub mod tree;

/// Dužina bloka za `n` elemenata, nađena merenjem (`blok` u `bench.json`):
/// ivica je po elementu mnogo jeftinija od polovljenja celog bloka, pa je
/// najbolji blok nekoliko puta duži od korena.
pub fn block_size(n: usize) -> usize {
    4 * n.isqrt().max(1)
}

/// Zajednički oblik, za testove i merenje.
pub trait Below {
    fn make(items: &[i32]) -> Self;
    fn put(&mut self, at: usize, value: i32);
    fn ask(&self, from: usize, to: usize, x: i32) -> usize;
}

macro_rules! below {
    ($($name:ty, $make:expr);*) => {$(
        impl Below for $name {
            fn make(items: &[i32]) -> Self {
                $make(items)
            }
            fn put(&mut self, at: usize, value: i32) {
                self.set(at, value);
            }
            fn ask(&self, from: usize, to: usize, x: i32) -> usize {
                self.below(from, to, x)
            }
        }
    )*};
}
below!(
    scan::Scan, scan::Scan::new;
    blocks::Blocks, |items: &[i32]| Self::new(items, block_size(items.len()));
    tree::Tree, tree::Tree::new
);

#[cfg(test)]
mod tests {
    use super::{Below, block_size, blocks::Blocks, scan::Scan, tree::Tree};

    struct Random(u64);

    impl Random {
        fn below(&mut self, n: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            ((self.0 >> 20) % n as u64) as usize
        }
        fn value(&mut self, values: usize) -> i32 {
            self.below(values) as i32 - values as i32 / 2
        }
    }

    /// Nasumične izmene i pitanja; merilo je obična petlja nad `Vec`-om.
    fn against_model(mut mine: impl Below, model: &mut [i32], values: usize, random: &mut Random) {
        let n = model.len();
        for _ in 0..300 {
            if n > 0 && random.below(2) == 0 {
                let (at, value) = (random.below(n), random.value(values));
                model[at] = value;
                mine.put(at, value);
            }
            let (a, b) = (random.below(n + 1), random.below(n + 1));
            let (from, to, x) = (a.min(b), a.max(b), random.value(values + 2));
            let mut expected = 0;
            for &v in &model[from..to] {
                expected += usize::from(v < x);
            }
            assert_eq!(mine.ask(from, to, x), expected, "{from}..{to} < {x}");
        }
    }

    #[test]
    fn same_as_model() {
        let mut random = Random(11);
        for n in [0, 1, 2, 3, 7, 8, 9, 31, 64, 100, 257] {
            // Mali raspon pravi mnogo jednakih vrednosti.
            for values in [1, 3, 1_000_000] {
                let items: Vec<i32> = (0..n).map(|_| random.value(values)).collect();
                against_model(Scan::make(&items), &mut items.clone(), values, &mut random);
                against_model(Tree::make(&items), &mut items.clone(), values, &mut random);
                for size in [1, 2, 3, 10, 16, 1000, block_size(n)] {
                    let mine = Blocks::new(&items, size);
                    against_model(mine, &mut items.clone(), values, &mut random);
                }
            }
        }
    }

    /// Dužina bloka menja brzinu, a nikad odgovor.
    #[test]
    fn every_block_size() {
        let items: Vec<i32> = (0..40).map(|i| i * 17 % 41).collect();
        let scan = Scan::new(&items);
        for size in 1..=45 {
            let mut blocks = Blocks::new(&items, size);
            blocks.set(20, items[20]); // izmena na istu vrednost
            for from in 0..=40 {
                for to in from..=40 {
                    assert_eq!(blocks.below(from, to, 20), scan.below(from, to, 20));
                }
            }
        }
    }

    /// Zamka kad nijedan blok nije ceo: ovoliko
    /// bi elemenata pregledala funkcija bez provere `first >= last`.
    #[test]
    fn edges_without_the_check_count_twice() {
        let items = [1; 12];
        let (from, to, size) = (5_usize, 7, 4);
        let (start, end) = (from.div_ceil(size) * size, to / size * size);
        assert_eq!((start, end), (8, 4));
        assert_eq!((start - from) + (to - end), 6); // a traže se dva
        assert_eq!(Blocks::new(&items, size).below(from, to, 2), 2);
    }

    /// Početni primer sa stranice.
    #[test]
    fn page_example() {
        let items = [40, 15, 70, 25, 90, 10, 55, 30, 65, 20, 85, 45];
        fn run(mut orders: impl Below) -> [usize; 4] {
            let first = orders.ask(1, 11, 50);
            orders.put(4, 35);
            let second = orders.ask(1, 11, 50);
            [first, second, orders.ask(5, 7, 60), orders.ask(0, 12, 30)]
        }
        assert_eq!(run(Scan::new(&items)), [5, 6, 2, 4]);
        assert_eq!(run(Blocks::new(&items, 4)), [5, 6, 2, 4]);
        assert_eq!(run(Tree::new(&items)), [5, 6, 2, 4]);
    }
}
