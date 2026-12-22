//! K-d tree: niz tačaka u kom je u sredini svakog dela tačka koja ga deli.
//! Pravljenje O(n log n), najbliža O(log n) u proseku a O(n) najgore.

pub type Point<const D: usize> = [f64; D];

pub struct KdTree<const D: usize> {
    /// Koren je u sredini. Levo od njega je jedna polovina, desno druga,
    /// i svaka je opet složena isto tako, po sledećoj osi.
    points: Vec<Point<D>>,
}

impl<const D: usize> KdTree<D> {
    pub fn new(points: &[Point<D>]) -> Self {
        let mut points = points.to_vec();
        build(&mut points, 0);
        Self { points }
    }

    pub fn nearest(&self, to: &Point<D>) -> Option<Point<D>> {
        let mut best = (f64::INFINITY, *self.points.first()?);
        search(&self.points, 0, to, &mut best);
        Some(best.1)
    }

    /// Sve tačke između uglova `low` i `high`, sa ivicama.
    pub fn within(&self, low: &Point<D>, high: &Point<D>) -> Vec<Point<D>> {
        let mut out = Vec::new();
        collect(&self.points, 0, low, high, &mut out);
        out
    }

    /// Tačke onim redom kojim su složene; koren je u sredini.
    pub fn points(&self) -> &[Point<D>] {
        &self.points
    }
}

fn build<const D: usize>(points: &mut [Point<D>], axis: usize) {
    if points.len() < 2 {
        return;
    }
    let middle = points.len() / 2;
    // Medijana dođe na sredinu, manje levo, veće desno. Ništa više od
    // toga ne treba, pa se ne plaća sortiranje.
    let by_axis = |a: &Point<D>, b: &Point<D>| a[axis].total_cmp(&b[axis]);
    let (left, _, right) = points.select_nth_unstable_by(middle, by_axis);
    build(left, (axis + 1) % D);
    build(right, (axis + 1) % D);
}

/// `best` je najmanji kvadrat rastojanja do sada, i tačka koja ga ima.
fn search<const D: usize>(
    points: &[Point<D>],
    axis: usize,
    to: &Point<D>,
    best: &mut (f64, Point<D>),
) {
    let middle = points.len() / 2;
    let Some(split) = points.get(middle) else {
        return;
    };
    let far = distance2(split, to);
    if far < best.0 {
        *best = (far, *split);
    }
    let (left, right) = (&points[..middle], &points[middle + 1..]);
    // Koliko je tražena tačka daleko od granice, i sa koje strane.
    let gap = to[axis] - split[axis];
    let (near, other) = if gap < 0.0 {
        (left, right)
    } else {
        (right, left)
    };
    let axis = (axis + 1) % D;
    search(near, axis, to, best);
    // Preko granice ništa nije bliže od same granice.
    if gap * gap < best.0 {
        search(other, axis, to, best);
    }
}

fn collect<const D: usize>(
    points: &[Point<D>],
    axis: usize,
    low: &Point<D>,
    high: &Point<D>,
    out: &mut Vec<Point<D>>,
) {
    let middle = points.len() / 2;
    let Some(split) = points.get(middle) else {
        return;
    };
    if (0..D).all(|a| low[a] <= split[a] && split[a] <= high[a]) {
        out.push(*split);
    }
    let next = (axis + 1) % D;
    // Strana se preskače kad je ceo pravougaonik na drugoj.
    if low[axis] <= split[axis] {
        collect(&points[..middle], next, low, high, out);
    }
    if split[axis] <= high[axis] {
        collect(&points[middle + 1..], next, low, high, out);
    }
}

/// Kvadrat rastojanja između dve tačke.
fn distance2<const D: usize>(a: &Point<D>, b: &Point<D>) -> f64 {
    a.iter().zip(b).map(|(x, y)| (x - y) * (x - y)).sum()
}
