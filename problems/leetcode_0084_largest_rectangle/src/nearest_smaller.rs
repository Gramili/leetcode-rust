//! Za svaki stub nađi najbliži niži levo i desno, skokovima preko poznatog.
//! Vreme O(n), dodatna memorija O(n).

pub fn largest_rectangle_area(heights: Vec<i32>) -> i32 {
    let n = heights.len();

    // left[i] je prvo mesto do kog se pravougaonik visine heights[i] može
    // proširiti ulevo. Odmah ispred njega je niži stub, ili početak niza.
    let mut left = vec![0; n];
    for i in 0..n {
        let mut from = i;
        // Ako sused nije niži, nisu ni svi koje je on već prešao. Zato se
        // ne ide stub po stub, nego skokom na njegov levi kraj.
        while from > 0 && heights[from - 1] >= heights[i] {
            from = left[from - 1];
        }
        left[i] = from;
    }

    // right[i] je prvo mesto desno na kom stoji niži stub, ili kraj niza.
    let mut right = vec![n; n];
    let mut best = 0;
    for i in (0..n).rev() {
        let mut to = i + 1;
        // Isto u ogledalu: skače se preko onoga što je sused već prešao.
        while to < n && heights[to] >= heights[i] {
            to = right[to];
        }
        right[i] = to;

        // Oba kraja su poznata, pa je poznata i najveća širina za visinu
        // ovog stuba.
        best = best.max(heights[i] * (to - left[i]) as i32);
    }
    best
}
