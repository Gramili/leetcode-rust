//! Napravi konveksni omotač svih temena; poligon je konveksan kad su sva
//! temena na njemu.
//! Vreme O(n log n), dodatna memorija O(n).

pub fn is_convex(points: Vec<Vec<i32>>) -> bool {
    type Point = (i32, i32);
    /// Jedna polovina omotača: tačke stižu redom, a one posle kojih bi se
    /// skrenulo udesno se izbace.
    fn half(points: impl Iterator<Item = Point>) -> usize {
        let mut chain: Vec<Point> = Vec::new();
        for p in points {
            while let [.., a, b] = chain[..] {
                let (dx, dy) = (b.0 - a.0, b.1 - a.1);
                // Strogo manje: tačka na samoj stranici ostaje.
                if dx * (p.1 - b.1) - dy * (p.0 - b.0) < 0 {
                    chain.pop();
                } else {
                    break;
                }
            }
            chain.push(p);
        }
        chain.len()
    }
    let mut sorted: Vec<_> = points.iter().map(|p| (p[0], p[1])).collect();
    // Sleva udesno, a na istom x odozdo nagore.
    sorted.sort_unstable();
    let lower = half(sorted.iter().copied());
    let upper = half(sorted.iter().rev().copied());
    // Krajnje levo i krajnje desno teme su u obe polovine.
    lower + upper - 2 == points.len()
}
