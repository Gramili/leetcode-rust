//! Predmeti koji se dodaju i pomeraju po mapi, i pitanje ko je u
//! pravougaoniku, na tri načina: prolaz, mreža i quadtree.

pub mod grid;
pub mod quad;
pub mod scan;

/// Zajednički oblik, za testove i merenje.
pub trait Places {
    fn put(&mut self, id: u32, point: [u32; 2]);
    fn remove(&mut self, id: u32);
    fn within(&self, low: [u32; 2], high: [u32; 2]) -> Vec<u32>;
}

macro_rules! places {
    ($name:ty) => {
        impl Places for $name {
            fn put(&mut self, id: u32, point: [u32; 2]) {
                self.put(id, point);
            }
            fn remove(&mut self, id: u32) {
                self.remove(id);
            }
            fn within(&self, low: [u32; 2], high: [u32; 2]) -> Vec<u32> {
                self.within(low, high)
            }
        }
    };
}
places!(scan::Scan);
places!(grid::Grid);
places!(quad::Quadtree);

/// Xorshift sa fiksnim semenom: isti ulazi pri svakom pokretanju.
pub struct Random(pub u64);

impl Random {
    pub fn below(&mut self, n: u32) -> u32 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 16) % u64::from(n)) as u32
    }
}

#[cfg(test)]
mod tests {
    use super::{Places, Random, grid::Grid, quad::Quadtree, scan::Scan};
    use std::collections::HashMap;

    type P = [u32; 2];

    fn sorted(mut ids: Vec<u32>) -> Vec<u32> {
        ids.sort_unstable();
        ids
    }

    /// Najprostiji model: mapa od broja ka mestu.
    fn model(all: &HashMap<u32, P>, low: P, high: P) -> Vec<u32> {
        let fits = |p: &P| (0..2).all(|a| (low[a]..=high[a]).contains(&p[a]));
        sorted(
            all.iter()
                .filter(|(_, p)| fits(p))
                .map(|(id, _)| *id)
                .collect(),
        )
    }

    /// Kvadrati bez preklapanja pokrivaju mapu, i nijedan nije prepun.
    fn check(tree: &Quadtree, bits: u32, cap: usize, points: usize) {
        let squares = tree.squares();
        let area: u64 = squares.iter().map(|s| u64::from(s.1).pow(2)).sum();
        assert_eq!(area, 1 << (2 * bits));
        assert_eq!(squares.iter().map(|s| s.2).sum::<usize>(), points);
        assert!(squares.iter().all(|s| s.2 <= cap || s.1 == 1));
    }

    #[test]
    fn all_agree_with_the_model() {
        let mut random = Random(11);
        for (bits, shift, cap, ids) in [
            (0, 0, 1, 5),
            (3, 1, 1, 30),
            (3, 0, 2, 200),
            (6, 3, 4, 100),
            (16, 12, 8, 300),
            (31, 27, 3, 50),
        ] {
            let side = 1_u32 << bits;
            let (mut scan, mut grid) = (Scan::default(), Grid::new(bits, shift));
            let mut tree = Quadtree::new(bits, cap);
            let mut all: HashMap<u32, P> = HashMap::new();
            for step in 0..6_000 {
                let id = random.below(ids);
                // Talasi: čas se mapa puni, čas prazni.
                if random.below(10) < if step / 1_000 % 2 == 0 { 2 } else { 7 } {
                    all.remove(&id);
                    Places::remove(&mut scan, id);
                    Places::remove(&mut grid, id);
                    Places::remove(&mut tree, id);
                } else {
                    let near = all.get(&id).filter(|_| random.below(2) == 0);
                    let p = match near {
                        // Mali korak, kao kod stvarnog kretanja.
                        Some(p) => {
                            p.map(|x: u32| (x + random.below(3)).saturating_sub(1).min(side - 1))
                        }
                        None => [random.below(side), random.below(side)],
                    };
                    all.insert(id, p);
                    Places::put(&mut scan, id, p);
                    Places::put(&mut grid, id, p);
                    Places::put(&mut tree, id, p);
                }
                if step % 7 == 0 {
                    let mut end = || random.below(side);
                    let (a, b): (P, P) = ([end(), end()], [end(), end()]);
                    let low = [a[0].min(b[0]), a[1].min(b[1])];
                    let high = [a[0].max(b[0]), a[1].max(b[1])];
                    let want = model(&all, low, high);
                    assert_eq!(sorted(scan.within(low, high)), want);
                    assert_eq!(sorted(grid.within(low, high)), want);
                    assert_eq!(sorted(tree.within(low, high)), want);
                    check(&tree, bits, cap, all.len());
                }
            }
            for id in 0..ids {
                Places::remove(&mut tree, id);
            }
            // Prazna mapa je opet jedan jedini kvadrat.
            assert_eq!(tree.squares(), [([0, 0], side, 0)]);
        }
    }

    /// Početni primer sa stranice: odgovor, i broj kvadrata sa slike.
    #[test]
    fn page_example() {
        let ops = [
            (0, [1, 14]),
            (1, [13, 13]),
            (2, [9, 2]),
            (3, [10, 1]),
            (4, [11, 3]),
            (5, [8, 0]),
            (6, [3, 5]),
            (4, [5, 4]),
        ];
        let (mut scan, mut grid) = (Scan::default(), Grid::new(4, 2));
        let mut tree = Quadtree::new(4, 2);
        for (id, p) in ops {
            Places::put(&mut scan, id, p);
            Places::put(&mut grid, id, p);
            Places::put(&mut tree, id, p);
        }
        let (low, high) = ([2, 1], [9, 6]);
        assert_eq!(sorted(scan.within(low, high)), [2, 4, 6]);
        assert_eq!(sorted(grid.within(low, high)), [2, 4, 6]);
        assert_eq!(sorted(tree.within(low, high)), [2, 4, 6]);
        let squares = tree.squares();
        assert_eq!(squares.len(), 10);
        assert!(squares.contains(&([10, 2], 2, 0)), "e je otišao");
        assert!(squares.contains(&([0, 0], 8, 2)));
    }

    /// Hiljadu predmeta na istom mestu: deli se do 1 × 1, pa staje.
    #[test]
    fn the_same_place_many_times() {
        let mut tree = Quadtree::new(10, 4);
        for id in 0..1_000 {
            tree.put(id, [700, 3]);
        }
        let squares = tree.squares();
        assert_eq!(squares.len(), 31);
        assert!(squares.contains(&([700, 3], 1, 1_000)));
        assert_eq!(tree.within([700, 3], [700, 3]).len(), 1_000);
        assert!(tree.within([701, 0], [1023, 1023]).is_empty());
    }

    /// Dva susedna predmeta dele kvadrat na svakom nivou, a dva daleka samo
    /// jednom: dubina zavisi od razmaka, ne od broja predmeta.
    #[test]
    fn depth_follows_the_gap() {
        let leaves = |a: P, b: P| {
            let mut tree = Quadtree::new(20, 1);
            tree.put(0, a);
            tree.put(1, b);
            tree.squares().len()
        };
        assert_eq!(leaves([0, 0], [1, 0]), 61);
        assert_eq!(leaves([0, 0], [1 << 19, 0]), 4);
        // I susedi preko sredine mape su u različitim četvrtinama odmah.
        assert_eq!(leaves([(1 << 19) - 1, 0], [1 << 19, 0]), 4);
    }

    /// Predmet koji šeta preko granice ne deli i ne spaja svaki put.
    #[test]
    fn no_flicker_on_the_border() {
        let mut tree = Quadtree::new(4, 4);
        for (id, p) in (0..).zip([[1, 1], [2, 2], [9, 1], [1, 9]]) {
            tree.put(id, p);
        }
        assert_eq!(tree.squares().len(), 1);
        tree.put(9, [7, 7]);
        for step in 0..10 {
            tree.put(9, [7 + step % 2, 7]);
            assert_eq!(tree.squares().len(), 4);
        }
        tree.remove(9);
        assert_eq!(tree.squares().len(), 4, "četiri predmeta: ostaje podela");
        tree.remove(0);
        tree.remove(1);
        assert_eq!(tree.squares().len(), 1, "dva predmeta: spojeno");
    }

    #[test]
    fn a_window_past_the_edge() {
        let (mut grid, mut tree) = (Grid::new(4, 2), Quadtree::new(4, 1));
        for (id, p) in (0..).zip([[15, 15], [0, 0], [15, 0]]) {
            grid.put(id, p);
            tree.put(id, p);
        }
        let far = [u32::MAX, u32::MAX];
        assert_eq!(sorted(grid.within([1, 0], far)), [0, 2]);
        assert_eq!(sorted(tree.within([1, 0], far)), [0, 2]);
    }

    #[test]
    #[should_panic(expected = "van mape")]
    fn outside_the_map() {
        Quadtree::new(4, 1).put(0, [16, 0]);
    }
}
