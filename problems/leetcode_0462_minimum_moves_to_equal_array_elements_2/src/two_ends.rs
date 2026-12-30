//! Uredi niz, pa spoji najmanji sa najvećim, sledeći sa pretposlednjim...

/// Medijana se nigde ne računa: dovoljne su razlike parova. O(n log n).
pub fn min_moves2(mut nums: Vec<i32>) -> i32 {
    nums.sort_unstable();
    let mut moves = 0;
    let mut rest = nums.as_slice();
    // Skida se po jedan broj sa oba kraja. Kad ostane jedan ili nijedan,
    // nema više para: srednji broj je već na cilju.
    while let [low, middle @ .., high] = rest {
        // Gde god da se nađu između, zajedno pređu tačno ovoliko.
        moves += high - low;
        rest = middle;
    }
    moves
}
