//! Gruba sila: svako redom se proverava sa svima ostalima.

/// Najviše n(n − 1) parova, a za svaki do dva pitanja: O(n²) poziva.
pub fn find_celebrity(n: i32, knows: impl Fn(i32, i32) -> bool) -> i32 {
    for candidate in 0..n {
        // Prvi pogrešan odgovor prekida proveru ovog kandidata.
        let confirmed = (0..n)
            .filter(|&x| x != candidate)
            .all(|x| !knows(candidate, x) && knows(x, candidate));
        if confirmed {
            return candidate;
        }
    }
    -1
}
