// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "grid": "pub type Point = [f64; 2];\n\npub struct Grid {\n    /// Tačke iste ćelije stoje jedna do druge.\n    points: Vec<Point>,\n    /// Ćelija c drži `points[start[c]..start[c + 1]]`.\n    start: Vec<usize>,\n    low: Point,\n    side: f64,\n    /// Broj kolona i broj redova.\n    size: [usize; 2],\n}\n\nimpl Grid {\n    pub fn new(points: &[Point]) -> Self {\n        let (mut low, mut high) = ([f64::MAX; 2], [f64::MIN; 2]);\n        for p in points {\n            for a in 0..2 {\n                (low[a], high[a]) = (low[a].min(p[a]), high[a].max(p[a]));\n            }\n        }\n        let (w, h, n) = (high[0] - low[0], high[1] - low[1], points.len());\n        // U proseku dve tačke po ćeliji, i nikad više od n ćelija u redu.\n        let side = (w * h * 2.0 / n as f64).sqrt().max(w.max(h) / n as f64);\n        let side = if side > 0.0 { side } else { 1.0 };\n        let mut grid = Self {\n            points: vec![[0.0; 2]; n],\n            start: Vec::new(),\n            low,\n            side,\n            size: [(w / side) as usize + 1, (h / side) as usize + 1],\n        };\n        // Prebrojavanje po ćelijama, pa svaka tačka na svoje mesto.\n        let mut next = vec![0; grid.size[0] * grid.size[1] + 1];\n        for p in points {\n            next[grid.index(grid.cell(p)) + 1] += 1;\n        }\n        for c in 1..next.len() {\n            next[c] += next[c - 1];\n        }\n        grid.start = next.clone();\n        for p in points {\n            let place = &mut next[grid.index(grid.cell(p))];\n            grid.points[*place] = *p;\n            *place += 1;\n        }\n        grid\n    }\n\n    /// Kolona i red; mesto van mreže pripada najbližoj ivičnoj ćeliji.\n    fn cell(&self, p: &Point) -> [usize; 2] {\n        // `as usize` od negativnog broja daje nulu.\n        let along = |a: usize| {\n            let steps = ((p[a] - self.low[a]) / self.side) as usize;\n            steps.min(self.size[a] - 1)\n        };\n        [along(0), along(1)]\n    }\n\n    fn index(&self, [col, row]: [usize; 2]) -> usize {\n        row * self.size[0] + col\n    }\n\n    fn inside(&self, cell: [usize; 2]) -> &[Point] {\n        let c = self.index(cell);\n        &self.points[self.start[c]..self.start[c + 1]]\n    }\n\n    pub fn nearest(&self, to: &Point) -> Option<Point> {\n        if self.points.is_empty() {\n            return None;\n        }\n        let ([col, row], [cols, rows]) = (self.cell(to), self.size);\n        let mut best = (f64::INFINITY, [0.0; 2]);\n        for ring in 0.. {\n            let (left, right) = (col.saturating_sub(ring), col + ring);\n            let (bottom, top) = (row.saturating_sub(ring), row + ring);\n            for r in bottom..=top.min(rows - 1) {\n                // Unutrašnjost kvadrata je već pregledana.\n                let whole = r + ring == row || r == top;\n                let step = if whole { 1 } else { (2 * ring).max(1) };\n                let first = if whole || col >= ring { left } else { right };\n                for c in (first..=right.min(cols - 1)).step_by(step) {\n                    for p in self.inside([c, r]) {\n                        let far = distance2(p, to);\n                        if far < best.0 {\n                            best = (far, *p);\n                        }\n                    }\n                }\n            }\n            // Sve izvan kvadrata je iza neke od njegove četiri ivice.\n            let line = |a: usize, k| self.low[a] + k as f64 * self.side;\n            let sides = [\n                (col > ring).then(|| to[0] - line(0, left)),\n                (right + 1 < cols).then(|| line(0, right + 1) - to[0]),\n                (row > ring).then(|| to[1] - line(1, bottom)),\n                (top + 1 < rows).then(|| line(1, top + 1) - to[1]),\n            ];\n            let sides = sides.into_iter().flatten();\n            let edge = sides.fold(f64::INFINITY, f64::min);\n            if edge == f64::INFINITY || edge * edge >= best.0 {\n                break;\n            }\n        }\n        Some(best.1)\n    }\n\n    /// Sve tačke između uglova `low` i `high`, sa ivicama.\n    pub fn within(&self, low: &Point, high: &Point) -> Vec<Point> {\n        let mut out = Vec::new();\n        if self.points.is_empty() {\n            return out;\n        }\n        let [left, bottom] = self.cell(low);\n        let [right, top] = self.cell(high);\n        let fits = |x, a: usize| low[a] <= x && x <= high[a];\n        for r in bottom..=top {\n            for c in left..=right {\n                // Ćelija na ivici ima i tačaka koje su van pravougaonika.\n                let points = self.inside([c, r]).iter();\n                let inside = |p: &&Point| fits(p[0], 0) && fits(p[1], 1);\n                out.extend(points.filter(inside));\n            }\n        }\n        out\n    }\n}\n\n/// Kvadrat rastojanja između dve tačke.\nfn distance2(a: &Point, b: &Point) -> f64 {\n    let (dx, dy) = (a[0] - b[0], a[1] - b[1]);\n    dx * dx + dy * dy\n}\n",
  "kd": "pub type Point<const D: usize> = [f64; D];\n\npub struct KdTree<const D: usize> {\n    /// Koren je u sredini. Levo od njega je jedna polovina, desno druga,\n    /// i svaka je opet složena isto tako, po sledećoj osi.\n    points: Vec<Point<D>>,\n}\n\nimpl<const D: usize> KdTree<D> {\n    pub fn new(points: &[Point<D>]) -> Self {\n        let mut points = points.to_vec();\n        build(&mut points, 0);\n        Self { points }\n    }\n\n    pub fn nearest(&self, to: &Point<D>) -> Option<Point<D>> {\n        let mut best = (f64::INFINITY, *self.points.first()?);\n        search(&self.points, 0, to, &mut best);\n        Some(best.1)\n    }\n\n    /// Sve tačke između uglova `low` i `high`, sa ivicama.\n    pub fn within(&self, low: &Point<D>, high: &Point<D>) -> Vec<Point<D>> {\n        let mut out = Vec::new();\n        collect(&self.points, 0, low, high, &mut out);\n        out\n    }\n\n    /// Tačke onim redom kojim su složene; koren je u sredini.\n    pub fn points(&self) -> &[Point<D>] {\n        &self.points\n    }\n}\n\nfn build<const D: usize>(points: &mut [Point<D>], axis: usize) {\n    if points.len() < 2 {\n        return;\n    }\n    let middle = points.len() / 2;\n    // Medijana dođe na sredinu, manje levo, veće desno. Ništa više od\n    // toga ne treba, pa se ne plaća sortiranje.\n    let by_axis = |a: &Point<D>, b: &Point<D>| a[axis].total_cmp(&b[axis]);\n    let (left, _, right) = points.select_nth_unstable_by(middle, by_axis);\n    build(left, (axis + 1) % D);\n    build(right, (axis + 1) % D);\n}\n\n/// `best` je najmanji kvadrat rastojanja do sada, i tačka koja ga ima.\nfn search<const D: usize>(\n    points: &[Point<D>],\n    axis: usize,\n    to: &Point<D>,\n    best: &mut (f64, Point<D>),\n) {\n    let middle = points.len() / 2;\n    let Some(split) = points.get(middle) else {\n        return;\n    };\n    let far = distance2(split, to);\n    if far < best.0 {\n        *best = (far, *split);\n    }\n    let (left, right) = (&points[..middle], &points[middle + 1..]);\n    // Koliko je tražena tačka daleko od granice, i sa koje strane.\n    let gap = to[axis] - split[axis];\n    let (near, other) = if gap < 0.0 {\n        (left, right)\n    } else {\n        (right, left)\n    };\n    let axis = (axis + 1) % D;\n    search(near, axis, to, best);\n    // Preko granice ništa nije bliže od same granice.\n    if gap * gap < best.0 {\n        search(other, axis, to, best);\n    }\n}\n\nfn collect<const D: usize>(\n    points: &[Point<D>],\n    axis: usize,\n    low: &Point<D>,\n    high: &Point<D>,\n    out: &mut Vec<Point<D>>,\n) {\n    let middle = points.len() / 2;\n    let Some(split) = points.get(middle) else {\n        return;\n    };\n    if (0..D).all(|a| low[a] <= split[a] && split[a] <= high[a]) {\n        out.push(*split);\n    }\n    let next = (axis + 1) % D;\n    // Strana se preskače kad je ceo pravougaonik na drugoj.\n    if low[axis] <= split[axis] {\n        collect(&points[..middle], next, low, high, out);\n    }\n    if split[axis] <= high[axis] {\n        collect(&points[middle + 1..], next, low, high, out);\n    }\n}\n\n/// Kvadrat rastojanja između dve tačke.\nfn distance2<const D: usize>(a: &Point<D>, b: &Point<D>) -> f64 {\n    a.iter().zip(b).map(|(x, y)| (x - y) * (x - y)).sum()\n}\n",
  "scan": "pub type Point<const D: usize> = [f64; D];\n\npub struct Scan<const D: usize> {\n    points: Vec<Point<D>>,\n}\n\nimpl<const D: usize> Scan<D> {\n    pub fn new(points: &[Point<D>]) -> Self {\n        Self {\n            points: points.to_vec(),\n        }\n    }\n\n    pub fn nearest(&self, to: &Point<D>) -> Option<Point<D>> {\n        let mut best = (f64::INFINITY, *self.points.first()?);\n        for point in &self.points {\n            // Koren nije potreban: bliža tačka ima i manji kvadrat.\n            let far = distance2(point, to);\n            if far < best.0 {\n                best = (far, *point);\n            }\n        }\n        Some(best.1)\n    }\n\n    /// Sve tačke između uglova `low` i `high`, sa ivicama.\n    pub fn within(&self, low: &Point<D>, high: &Point<D>) -> Vec<Point<D>> {\n        let fits = |x, a: usize| low[a] <= x && x <= high[a];\n        let inside = |p: &&Point<D>| (0..D).all(|a| fits(p[a], a));\n        self.points.iter().filter(inside).copied().collect()\n    }\n}\n\n/// Kvadrat rastojanja između dve tačke.\nfn distance2<const D: usize>(a: &Point<D>, b: &Point<D>) -> f64 {\n    a.iter().zip(b).map(|(x, y)| (x - y) * (x - y)).sum()\n}\n"
 },
 "bench": {
  "ravnomerno": [
   {
    "n": 100,
    "scan": 137.46,
    "grid": 122.088,
    "kd": 127.717
   },
   {
    "n": 1000,
    "scan": 1046.153,
    "grid": 145.649,
    "kd": 192.728
   },
   {
    "n": 10000,
    "scan": 10153.841,
    "grid": 156.184,
    "kd": 256.457
   },
   {
    "n": 100000,
    "scan": 106627.156,
    "grid": 190.506,
    "kd": 344.385
   },
   {
    "n": 1000000,
    "scan": 1532915.125,
    "grid": 201.214,
    "kd": 445.425
   }
  ],
  "grozd": [
   {
    "n": 100,
    "scan": 142.116,
    "grid": 127.071,
    "kd": 141.667
   },
   {
    "n": 1000,
    "scan": 1046.196,
    "grid": 1149.853,
    "kd": 201.857
   },
   {
    "n": 10000,
    "scan": 9995.818,
    "grid": 10688.946,
    "kd": 273.488
   },
   {
    "n": 100000,
    "scan": 106826.844,
    "grid": 74730.891,
    "kd": 349.562
   },
   {
    "n": 1000000,
    "scan": 1550872.25,
    "grid": 364372.531,
    "kd": 402.299
   }
  ],
  "krug": [
   {
    "n": 100,
    "scan": 141.391,
    "grid": 479.406,
    "kd": 621.704
   },
   {
    "n": 1000,
    "scan": 1116.468,
    "grid": 3365.415,
    "kd": 5983.892
   },
   {
    "n": 10000,
    "scan": 10851.946,
    "grid": 32150.52,
    "kd": 61340.57
   },
   {
    "n": 100000,
    "scan": 115031.164,
    "grid": 339807.094,
    "kd": 633756.875
   },
   {
    "n": 1000000,
    "scan": 1647466.75,
    "grid": 4998646,
    "kd": 7839510.5
   }
  ],
  "pravougaonik": [
   {
    "n": 100,
    "scan": 452.589,
    "grid": 392.552,
    "kd": 486.981
   },
   {
    "n": 1000,
    "scan": 4286.095,
    "grid": 471.376,
    "kd": 661.925
   },
   {
    "n": 10000,
    "scan": 35617.859,
    "grid": 478.366,
    "kd": 762.667
   },
   {
    "n": 100000,
    "scan": 280580.188,
    "grid": 540.378,
    "kd": 871.094
   },
   {
    "n": 1000000,
    "scan": 3012264.5,
    "grid": 561.853,
    "kd": 967.082
   }
  ],
  "pravljenje": [
   {
    "n": 100,
    "scan": 62.404,
    "grid": 3064.631,
    "kd": 3320.385
   },
   {
    "n": 1000,
    "scan": 479.5,
    "grid": 29388.24,
    "kd": 50128.863
   },
   {
    "n": 10000,
    "scan": 7721.484,
    "grid": 302941.406,
    "kd": 713511.688
   },
   {
    "n": 100000,
    "scan": 202502.547,
    "grid": 3283497.5,
    "kd": 8609124
   },
   {
    "n": 1000000,
    "scan": 2322161.75,
    "grid": 47531866,
    "kd": 98881908
   }
  ],
  "memorija": [
   {
    "n": 100,
    "scan": 16,
    "grid": 21.2,
    "kd": 16
   },
   {
    "n": 1000,
    "scan": 16,
    "grid": 20.24,
    "kd": 16
   },
   {
    "n": 10000,
    "scan": 16,
    "grid": 20.034,
    "kd": 16
   },
   {
    "n": 100000,
    "scan": 16,
    "grid": 20.014,
    "kd": 16
   },
   {
    "n": 1000000,
    "scan": 16,
    "grid": 20.01,
    "kd": 16
   }
  ],
  "dimenzije": [
   {
    "n": 2,
    "scan": 126500.391,
    "kd": 320.628,
    "visited": 23.28
   },
   {
    "n": 4,
    "scan": 232880.938,
    "kd": 1517.03,
    "visited": 77.32
   },
   {
    "n": 8,
    "scan": 472291.688,
    "kd": 31689.48,
    "visited": 1644.565
   },
   {
    "n": 16,
    "scan": 1269224.75,
    "kd": 2767151,
    "visited": 92730.965
   }
  ]
 },
 "concepts": []
};
