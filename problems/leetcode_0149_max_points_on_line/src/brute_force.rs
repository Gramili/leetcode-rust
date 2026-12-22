//! Gruba sila: svaki par tačaka određuje pravu, pa se prebroje sve tačke na
//! njoj. Kolinearnost se proverava vektorskim proizvodom, bez deljenja.

pub fn max_points(points: Vec<Vec<i32>>) -> i32 {
    let n = points.len();
    // Jedna tačka je sama na svakoj pravoj kroz nju.
    let mut best = n.min(1);
    for i in 0..n {
        for j in i + 1..n {
            let (a, b) = (&points[i], &points[j]);
            let (dx, dy) = (b[0] - a[0], b[1] - a[1]);
            // Tačka p je na pravoj kroz a i b kad je vektorski proizvod
            // (b − a) × (p − a) nula. Proizvodi staju u i32: do 4 · 10⁸.
            let on_line = points
                .iter()
                .filter(|p| dx * (p[1] - a[1]) == dy * (p[0] - a[0]))
                .count();
            best = best.max(on_line);
        }
    }
    best as i32
}
