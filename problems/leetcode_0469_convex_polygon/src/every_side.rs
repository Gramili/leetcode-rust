//! Povuci pravu kroz svaku stranicu: u konveksnom poligonu nijedna prava
//! nema temena sa obe svoje strane.
//! Vreme O(n²), dodatna memorija O(1).

pub fn is_convex(points: Vec<Vec<i32>>) -> bool {
    let n = points.len();
    for i in 0..n {
        // Stranica od temena i do sledećeg; posle poslednjeg ide prvo.
        let (a, b) = (&points[i], &points[(i + 1) % n]);
        let (dx, dy) = (b[0] - a[0], b[1] - a[1]);
        let (mut left, mut right) = (false, false);
        for p in &points {
            // Znak proizvoda kaže sa koje je strane prave tačka p.
            let side = dx * (p[1] - a[1]) - dy * (p[0] - a[0]);
            left |= side > 0;
            right |= side < 0;
        }
        // Temena sa obe strane: prava seče poligon.
        if left && right {
            return false;
        }
    }
    true
}
