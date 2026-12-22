//! Mreža jednakih ćelija: tačke su složene po ćelijama, red po red.
//! Kad su tačke ravnomerne, najbliža je O(1) u proseku; inače do O(n).

pub type Point = [f64; 2];

pub struct Grid {
    /// Tačke iste ćelije stoje jedna do druge.
    points: Vec<Point>,
    /// Ćelija c drži `points[start[c]..start[c + 1]]`.
    start: Vec<usize>,
    low: Point,
    side: f64,
    /// Broj kolona i broj redova.
    size: [usize; 2],
}

impl Grid {
    pub fn new(points: &[Point]) -> Self {
        let (mut low, mut high) = ([f64::MAX; 2], [f64::MIN; 2]);
        for p in points {
            for a in 0..2 {
                (low[a], high[a]) = (low[a].min(p[a]), high[a].max(p[a]));
            }
        }
        let (w, h, n) = (high[0] - low[0], high[1] - low[1], points.len());
        // U proseku dve tačke po ćeliji, i nikad više od n ćelija u redu.
        let side = (w * h * 2.0 / n as f64).sqrt().max(w.max(h) / n as f64);
        let side = if side > 0.0 { side } else { 1.0 };
        let mut grid = Self {
            points: vec![[0.0; 2]; n],
            start: Vec::new(),
            low,
            side,
            size: [(w / side) as usize + 1, (h / side) as usize + 1],
        };
        // Prebrojavanje po ćelijama, pa svaka tačka na svoje mesto.
        let mut next = vec![0; grid.size[0] * grid.size[1] + 1];
        for p in points {
            next[grid.index(grid.cell(p)) + 1] += 1;
        }
        for c in 1..next.len() {
            next[c] += next[c - 1];
        }
        grid.start = next.clone();
        for p in points {
            let place = &mut next[grid.index(grid.cell(p))];
            grid.points[*place] = *p;
            *place += 1;
        }
        grid
    }

    /// Kolona i red; mesto van mreže pripada najbližoj ivičnoj ćeliji.
    fn cell(&self, p: &Point) -> [usize; 2] {
        // `as usize` od negativnog broja daje nulu.
        let along = |a: usize| {
            let steps = ((p[a] - self.low[a]) / self.side) as usize;
            steps.min(self.size[a] - 1)
        };
        [along(0), along(1)]
    }

    fn index(&self, [col, row]: [usize; 2]) -> usize {
        row * self.size[0] + col
    }

    fn inside(&self, cell: [usize; 2]) -> &[Point] {
        let c = self.index(cell);
        &self.points[self.start[c]..self.start[c + 1]]
    }

    pub fn nearest(&self, to: &Point) -> Option<Point> {
        if self.points.is_empty() {
            return None;
        }
        let ([col, row], [cols, rows]) = (self.cell(to), self.size);
        let mut best = (f64::INFINITY, [0.0; 2]);
        for ring in 0.. {
            let (left, right) = (col.saturating_sub(ring), col + ring);
            let (bottom, top) = (row.saturating_sub(ring), row + ring);
            for r in bottom..=top.min(rows - 1) {
                // Unutrašnjost kvadrata je već pregledana.
                let whole = r + ring == row || r == top;
                let step = if whole { 1 } else { (2 * ring).max(1) };
                let first = if whole || col >= ring { left } else { right };
                for c in (first..=right.min(cols - 1)).step_by(step) {
                    for p in self.inside([c, r]) {
                        let far = distance2(p, to);
                        if far < best.0 {
                            best = (far, *p);
                        }
                    }
                }
            }
            // Sve izvan kvadrata je iza neke od njegove četiri ivice.
            let line = |a: usize, k| self.low[a] + k as f64 * self.side;
            let sides = [
                (col > ring).then(|| to[0] - line(0, left)),
                (right + 1 < cols).then(|| line(0, right + 1) - to[0]),
                (row > ring).then(|| to[1] - line(1, bottom)),
                (top + 1 < rows).then(|| line(1, top + 1) - to[1]),
            ];
            let sides = sides.into_iter().flatten();
            let edge = sides.fold(f64::INFINITY, f64::min);
            if edge == f64::INFINITY || edge * edge >= best.0 {
                break;
            }
        }
        Some(best.1)
    }

    /// Sve tačke između uglova `low` i `high`, sa ivicama.
    pub fn within(&self, low: &Point, high: &Point) -> Vec<Point> {
        let mut out = Vec::new();
        if self.points.is_empty() {
            return out;
        }
        let [left, bottom] = self.cell(low);
        let [right, top] = self.cell(high);
        let fits = |x, a: usize| low[a] <= x && x <= high[a];
        for r in bottom..=top {
            for c in left..=right {
                // Ćelija na ivici ima i tačaka koje su van pravougaonika.
                let points = self.inside([c, r]).iter();
                let inside = |p: &&Point| fits(p[0], 0) && fits(p[1], 1);
                out.extend(points.filter(inside));
            }
        }
        out
    }
}

/// Kvadrat rastojanja između dve tačke.
fn distance2(a: &Point, b: &Point) -> f64 {
    let (dx, dy) = (a[0] - b[0], a[1] - b[1]);
    dx * dx + dy * dy
}
