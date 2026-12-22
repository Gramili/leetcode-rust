//! Najbliža tačka i tačke u pravougaoniku, na tri načina: prolaz kroz sve,
//! mreža ćelija i k-d tree.

pub mod grid;
pub mod kd;
pub mod scan;

/// Zajednički oblik u ravni, za testove i merenje.
pub trait Places {
    fn open(points: &[[f64; 2]]) -> Self;
    fn closest(&self, to: &[f64; 2]) -> Option<[f64; 2]>;
    fn between(&self, low: &[f64; 2], high: &[f64; 2]) -> Vec<[f64; 2]>;
}

macro_rules! places {
    ($name:ty) => {
        impl Places for $name {
            fn open(points: &[[f64; 2]]) -> Self {
                Self::new(points)
            }
            fn closest(&self, to: &[f64; 2]) -> Option<[f64; 2]> {
                self.nearest(to)
            }
            fn between(&self, low: &[f64; 2], high: &[f64; 2]) -> Vec<[f64; 2]> {
                self.within(low, high)
            }
        }
    };
}
places!(scan::Scan<2>);
places!(grid::Grid);
places!(kd::KdTree<2>);

/// Koliko tačaka `nearest` pogleda. Isti postupak kao u `kd.rs`, samo broji;
/// test proverava da mu je i odgovor isti.
pub fn visited<const D: usize>(tree: &kd::KdTree<D>, to: &[f64; D]) -> (usize, f64) {
    fn walk<const D: usize>(
        points: &[[f64; D]],
        axis: usize,
        to: &[f64; D],
        seen: &mut (usize, f64),
    ) {
        let middle = points.len() / 2;
        let Some(split) = points.get(middle) else {
            return;
        };
        let far: f64 = split.iter().zip(to).map(|(x, y)| (x - y) * (x - y)).sum();
        *seen = (seen.0 + 1, seen.1.min(far));
        let (left, right) = (&points[..middle], &points[middle + 1..]);
        let gap = to[axis] - split[axis];
        let (near, other) = if gap < 0.0 {
            (left, right)
        } else {
            (right, left)
        };
        walk(near, (axis + 1) % D, to, seen);
        if gap * gap < seen.1 {
            walk(other, (axis + 1) % D, to, seen);
        }
    }
    let mut seen = (0, f64::INFINITY);
    walk(tree.points(), 0, to, &mut seen);
    seen
}

/// Xorshift sa fiksnim semenom: isti ulazi pri svakom pokretanju.
pub struct Random(pub u64);

impl Random {
    pub fn below(&mut self, n: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 16) % n as u64) as usize
    }

    /// Realan broj od 0 do 1.
    pub fn unit(&mut self) -> f64 {
        self.below(1 << 40) as f64 / (1_u64 << 40) as f64
    }

    pub fn point<const D: usize>(&mut self) -> [f64; D] {
        std::array::from_fn(|_| self.unit())
    }
}

#[cfg(test)]
mod tests {
    use super::{Places, Random, grid::Grid, kd::KdTree, scan::Scan, visited};

    type P = [f64; 2];

    fn distance2<const D: usize>(a: &[f64; D], b: &[f64; D]) -> f64 {
        a.iter().zip(b).map(|(x, y)| (x - y) * (x - y)).sum()
    }

    fn sorted(mut points: Vec<P>) -> Vec<P> {
        points.sort_by(|a, b| a[0].total_cmp(&b[0]).then(a[1].total_cmp(&b[1])));
        points
    }

    /// Kad su dve tačke jednako blizu, sme bilo koja, pa se porede
    /// rastojanja, a za pravougaonik cele grupe tačaka.
    fn same(points: &[P], random: &mut Random, any: impl Fn(&mut Random) -> P) {
        let (scan, grid, tree) = (
            Scan::<2>::open(points),
            Grid::open(points),
            KdTree::<2>::open(points),
        );
        for _ in 0..200 {
            let to = any(random);
            let far = |p: Option<P>| p.map(|p| distance2(&p, &to));
            let want = far(scan.closest(&to));
            assert_eq!(far(grid.closest(&to)), want, "mreža, {to:?}");
            assert_eq!(far(tree.closest(&to)), want, "stablo, {to:?}");
            let (a, b) = (any(random), any(random));
            let low = [a[0].min(b[0]), a[1].min(b[1])];
            let high = [a[0].max(b[0]), a[1].max(b[1])];
            let want = sorted(scan.between(&low, &high));
            assert_eq!(sorted(grid.between(&low, &high)), want);
            assert_eq!(sorted(tree.between(&low, &high)), want);
        }
    }

    #[test]
    fn all_three_agree() {
        let mut random = Random(11);
        // Celi brojevi u malom opsegu: mnogo jednakih koordinata i duplikata.
        let whole = |r: &mut Random| [r.below(12) as f64 - 2.0, r.below(12) as f64];
        let real = |r: &mut Random| [r.unit() * 3.0 - 1.0, r.unit() * 3.0 - 1.0];
        // Gust grozd i nekoliko dalekih tačaka.
        let cluster = |r: &mut Random| match r.below(20) {
            0 => [r.unit() * 1_000.0, r.unit() * 1_000.0],
            _ => [r.unit(), r.unit()],
        };
        let line = |r: &mut Random| [r.unit(), 5.0];
        for n in (0..40).chain([200, 1_000]) {
            let mut many = |make: &dyn Fn(&mut Random) -> P| {
                (0..n).map(|_| make(&mut random)).collect::<Vec<P>>()
            };
            let inputs = [many(&whole), many(&real), many(&cluster), many(&line)];
            same(&inputs[0], &mut random, whole);
            same(&inputs[1], &mut random, real);
            same(&inputs[2], &mut random, cluster);
            same(&inputs[3], &mut random, real);
            same(&vec![[4.0, 4.0]; n], &mut random, whole);
        }
    }

    /// Početni primer sa stranice: odgovori, i niz onako kako je nacrtan.
    #[test]
    fn page_example() {
        let pairs = |text: &str| -> Vec<P> {
            let one = |s: &str| {
                let (x, y) = s.split_once(',').expect("x,y");
                [x.parse().expect("broj"), y.parse().expect("broj")]
            };
            text.split(' ').map(one).collect()
        };
        let points = pairs("7,1 0,3 9,6 6,9 1,0 0,2 1,8 2,8 5,7 3,3 9,0");
        fn answers<T: Places>(points: &[P]) -> (Option<P>, Vec<P>) {
            let mine = T::open(points);
            let inside = mine.between(&[4.0, 7.0], &[9.0, 9.0]);
            (mine.closest(&[7.0, 7.0]), sorted(inside))
        }
        let want = (Some([5.0, 7.0]), pairs("5,7 6,9"));
        assert_eq!(answers::<Scan<2>>(&points), want);
        assert_eq!(answers::<Grid>(&points), want);
        assert_eq!(answers::<KdTree<2>>(&points), want);
        let tree = KdTree::new(&points);
        let drawn = pairs("0,2 1,0 0,3 1,8 2,8 3,3 7,1 9,0 9,6 5,7 6,9");
        assert_eq!(tree.points(), drawn);
        assert_eq!(visited(&tree, &[7.0, 7.0]), (6, 4.0));
    }

    /// Isto stablo radi i u više dimenzija.
    #[test]
    fn five_dimensions() {
        let mut random = Random(5);
        let points: Vec<[f64; 5]> = (0..2_000).map(|_| random.point()).collect();
        let (scan, tree) = (Scan::new(&points), KdTree::new(&points));
        for _ in 0..200 {
            let to = random.point();
            let far = |p: Option<[f64; 5]>| p.map(|p| distance2(&p, &to));
            assert_eq!(far(tree.nearest(&to)), far(scan.nearest(&to)));
            assert_eq!(Some(visited(&tree, &to).1), far(tree.nearest(&to)));
        }
    }

    /// Levo od sredine ništa nije veće, desno ništa manje, na svakom nivou.
    #[test]
    fn the_middle_splits_every_part() {
        fn check(points: &[P], axis: usize) {
            let middle = points.len() / 2;
            let Some(split) = points.get(middle) else {
                return;
            };
            assert!(points[..middle].iter().all(|p| p[axis] <= split[axis]));
            assert!(points[middle..].iter().all(|p| p[axis] >= split[axis]));
            check(&points[..middle], 1 - axis);
            check(&points[middle + 1..], 1 - axis);
        }
        let mut random = Random(3);
        let any = |_| [random.below(50) as f64, random.below(50) as f64];
        let points: Vec<P> = (0..1_000).map(any).collect();
        check(KdTree::new(&points).points(), 0);
    }

    /// Kad su sve tačke jednako daleko, nijedna polovina se ne odseca.
    #[test]
    fn a_circle_defeats_the_cut() {
        let circle = |i: usize| {
            let angle = i as f64 * std::f64::consts::TAU / 1_000.0;
            [angle.cos(), angle.sin()]
        };
        let points: Vec<P> = (0..1_000).map(circle).collect();
        let (seen, _) = visited(&KdTree::new(&points), &[0.0, 0.0]);
        assert!(seen > 950, "{seen}");
    }

    /// Brojevi sa slike „Mnogo dimenzija“ u tabu „Dublje“.
    #[test]
    fn visited_by_dimension() {
        fn average<const D: usize>() -> usize {
            let mut random = Random(0x2545_F491_4F6C_DD1D);
            let points: Vec<[f64; D]> = (0..10_000).map(|_| random.point()).collect();
            let tree = KdTree::new(&points);
            let seen = |_| visited(&tree, &random.point()).0;
            (0..200).map(seen).sum::<usize>() / 200
        }
        let all = [
            average::<2>(),
            average::<4>(),
            average::<8>(),
            average::<12>(),
            average::<16>(),
        ];
        assert_eq!(all, [19, 58, 794, 7_296, 9_813]);
    }
}
