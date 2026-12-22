//! Grupe koje se samo spajaju, napravljene od nule na tri načina: oznake,
//! stabla bez pravila i Union-Find. `partial` ima pravila odvojeno, za merenje.

pub mod forest;
pub mod labels;
pub mod union_find;

/// Isto stablo roditelja, a svako od dva pravila može da se isključi.
pub mod partial {
    pub struct Groups<const BY_SIZE: bool, const SHORTEN: bool> {
        parent: Vec<usize>,
        size: Vec<usize>,
    }

    impl<const BY_SIZE: bool, const SHORTEN: bool> Groups<BY_SIZE, SHORTEN> {
        pub fn new(n: usize) -> Self {
            Self {
                parent: (0..n).collect(),
                size: vec![1; if BY_SIZE { n } else { 0 }],
            }
        }

        pub fn find(&mut self, mut x: usize) -> usize {
            while self.parent[x] != x {
                if SHORTEN {
                    self.parent[x] = self.parent[self.parent[x]];
                }
                x = self.parent[x];
            }
            x
        }

        pub fn union(&mut self, a: usize, b: usize) -> bool {
            let (mut a, mut b) = (self.find(a), self.find(b));
            if a == b {
                return false;
            }
            if BY_SIZE {
                if self.size[b] < self.size[a] {
                    (a, b) = (b, a);
                }
                self.size[b] += self.size[a];
            }
            self.parent[a] = b;
            true
        }
    }
}

/// Zajednički oblik, za testove i merenje.
pub trait Sets {
    fn make(n: usize) -> Self;
    fn root(&mut self, x: usize) -> usize;
    fn join(&mut self, a: usize, b: usize) -> bool;
}

macro_rules! sets {
    ($($name:ty),*) => {$(
        impl Sets for $name {
            fn make(n: usize) -> Self {
                Self::new(n)
            }
            fn root(&mut self, x: usize) -> usize {
                self.find(x)
            }
            fn join(&mut self, a: usize, b: usize) -> bool {
                self.union(a, b)
            }
        }
    )*};
}
sets!(
    labels::Groups,
    forest::Groups,
    union_find::UnionFind,
    partial::Groups<true, false>,
    partial::Groups<false, true>
);

#[cfg(test)]
mod tests {
    use super::{Sets, forest, labels, partial, union_find::UnionFind};

    struct Random(u64);

    impl Random {
        fn below(&mut self, n: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            ((self.0 >> 20) % n as u64) as usize
        }
    }

    /// Merilo bez ikakve ideje: spisak grupa, svaka sa spiskom članova.
    struct Simple(Vec<Vec<usize>>);

    impl Simple {
        fn home(&self, x: usize) -> usize {
            self.0.iter().position(|group| group.contains(&x)).unwrap()
        }

        fn join(&mut self, a: usize, b: usize) -> bool {
            let (from, to) = (self.home(a), self.home(b));
            if from != to {
                let moved = std::mem::take(&mut self.0[from]);
                self.0[to].extend(moved);
            }
            from != to
        }
    }

    fn against_simple<S: Sets>(seed: u64, n: usize) {
        let mut random = Random(seed);
        let mut mine = S::make(n);
        let mut simple = Simple((0..n).map(|x| vec![x]).collect());
        for _ in 0..4 * n {
            let (a, b) = (random.below(n), random.below(n));
            if random.below(3) == 0 {
                assert_eq!(mine.join(a, b), simple.join(a, b), "{a} {b}");
            }
            assert_eq!(
                mine.root(a) == mine.root(b),
                simple.home(a) == simple.home(b)
            );
            // Predstavnik je član baš te grupe, i sam sebi predstavnik.
            let root = mine.root(a);
            assert!(simple.0[simple.home(a)].contains(&root));
            assert_eq!(mine.root(root), root);
        }
    }

    #[test]
    fn same_as_lists() {
        for seed in 1..=20 {
            for n in [1, 2, 8, 60, 200] {
                against_simple::<labels::Groups>(seed, n);
                against_simple::<forest::Groups>(seed, n);
                against_simple::<UnionFind>(seed, n);
                against_simple::<partial::Groups<true, false>>(seed, n);
                against_simple::<partial::Groups<false, true>>(seed, n);
            }
        }
    }

    #[test]
    fn sizes_add_up() {
        let (mut random, mut sets) = (Random(3), UnionFind::new(300));
        let mut simple = Simple((0..300).map(|x| vec![x]).collect());
        for _ in 0..1_000 {
            let (a, b) = (random.below(300), random.below(300));
            sets.union(a, b);
            simple.join(a, b);
            assert_eq!(sets.size_of(a), simple.0[simple.home(a)].len());
            assert!(sets.same(a, b));
        }
    }

    /// Koraka do korena, bez skraćivanja; radi nad oblikom koji sam pravi.
    fn depth(parent: &[usize], mut x: usize) -> usize {
        let mut steps = 0;
        while parent[x] != x {
            x = parent[x];
            steps += 1;
        }
        steps
    }

    /// Tvrdnja sa stranice: manje pod veće daje dubinu najviše log2 n, i to
    /// se zaista dostiže kad se stalno spajaju jednake grupe.
    #[test]
    fn depth_is_at_most_log_n() {
        for seed in 1..=50 {
            let (n, mut random) = (256, Random(seed));
            let (mut parent, mut size): (Vec<_>, _) = ((0..n).collect(), vec![1; n]);
            for _ in 0..4 * n {
                let mut ends = [random.below(n), random.below(n)];
                for x in &mut ends {
                    while parent[*x] != *x {
                        *x = parent[*x];
                    }
                }
                ends.sort_by_key(|&root| size[root]);
                let [small, big] = ends;
                if small != big {
                    parent[small] = big;
                    size[big] += size[small];
                }
                let deep = (0..n).map(|x| depth(&parent, x)).max();
                assert!(deep <= Some(8), "{deep:?}");
            }
        }
        let mut parent: Vec<usize> = (0..256).collect();
        for half in (0..8).map(|k| 1 << k) {
            for root in (0..256).step_by(2 * half) {
                parent[root + half] = root;
            }
        }
        assert_eq!((0..256).map(|x| depth(&parent, x)).max(), Some(8));
    }

    /// Početni primer sa stranice.
    #[test]
    fn page_example() {
        fn run<S: Sets>() -> (bool, usize) {
            let mut sets = S::make(8);
            for pair in ["AB", "AC", "AD", "EF", "AE", "CF"] {
                let ends = pair.as_bytes();
                let (a, b) = (ends[0] - b'A', ends[1] - b'A');
                // Poslednji par je već u istoj grupi.
                assert_eq!(sets.join(a.into(), b.into()), pair != "CF");
            }
            let groups = (0..8).filter(|&x| sets.root(x) == x).count();
            (sets.root(1) == sets.root(5), groups)
        }
        assert_eq!(run::<labels::Groups>(), (true, 3));
        assert_eq!(run::<forest::Groups>(), (true, 3));
        assert_eq!(run::<UnionFind>(), (true, 3));
    }
}
