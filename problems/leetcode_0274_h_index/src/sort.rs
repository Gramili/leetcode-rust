//! Uredi od najcitiranijeg, pa broj dok rad na mestu h ima više od h citata.
//! Vreme O(n log n); memorija O(1).

pub fn h_index(mut citations: Vec<i32>) -> i32 {
    // Zamenjeni a i b: opadajući red.
    citations.sort_unstable_by(|a, b| b.cmp(a));
    let mut h = 0;
    for c in citations {
        // Ispred ovog rada je njih h, i svi imaju bar koliko i on.
        if c <= h {
            break;
        }
        h += 1;
    }
    h
}
