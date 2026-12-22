//! Prolaz kroz sve tačke: ništa se ne pravi unapred.
//! Najbliža O(n), pravougaonik O(n).

pub type Point<const D: usize> = [f64; D];

pub struct Scan<const D: usize> {
    points: Vec<Point<D>>,
}

impl<const D: usize> Scan<D> {
    pub fn new(points: &[Point<D>]) -> Self {
        Self {
            points: points.to_vec(),
        }
    }

    pub fn nearest(&self, to: &Point<D>) -> Option<Point<D>> {
        let mut best = (f64::INFINITY, *self.points.first()?);
        for point in &self.points {
            // Koren nije potreban: bliža tačka ima i manji kvadrat.
            let far = distance2(point, to);
            if far < best.0 {
                best = (far, *point);
            }
        }
        Some(best.1)
    }

    /// Sve tačke između uglova `low` i `high`, sa ivicama.
    pub fn within(&self, low: &Point<D>, high: &Point<D>) -> Vec<Point<D>> {
        let fits = |x, a: usize| low[a] <= x && x <= high[a];
        let inside = |p: &&Point<D>| (0..D).all(|a| fits(p[a], a));
        self.points.iter().filter(inside).copied().collect()
    }
}

/// Kvadrat rastojanja između dve tačke.
fn distance2<const D: usize>(a: &Point<D>, b: &Point<D>) -> f64 {
    a.iter().zip(b).map(|(x, y)| (x - y) * (x - y)).sum()
}
