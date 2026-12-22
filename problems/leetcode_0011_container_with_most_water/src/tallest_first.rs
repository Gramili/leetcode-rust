//! Od najviše linije ka najnižoj: za svaku nađi najdalju koja nije niža.
//! Vreme O(n log n), dodatna memorija O(n).

use std::cmp::Reverse;

pub fn max_area(height: Vec<i32>) -> i32 {
    // Sortiraju se položaji, a ne visine: položaj je potreban za širinu.
    let mut order: Vec<usize> = (0..height.len()).collect();
    order.sort_unstable_by_key(|&i| Reverse(height[i]));

    // Krajnji položaji među do sada obrađenim linijama. Nijedna od njih
    // nije niža od trenutne, pa je trenutna uvek ta koja ograničava vodu.
    let (mut first, mut last) = (order[0], order[0]);
    let mut best = 0;

    for i in order {
        first = first.min(i);
        last = last.max(i);

        // Najdalja obrađena linija je na jednom od dva kraja.
        let width = (i - first).max(last - i) as i32;
        best = best.max(width * height[i]);
    }

    best
}
