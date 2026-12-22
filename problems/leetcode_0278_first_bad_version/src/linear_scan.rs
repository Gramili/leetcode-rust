//! Redom od prve verzije, dok se ne naiđe na neispravnu.

/// Poziva je onoliko koliko ima ispravnih verzija, i još jedan: O(n).
pub fn first_bad_version(n: i32, is_bad_version: impl Fn(i32) -> bool) -> i32 {
    for version in 1..n {
        if is_bad_version(version) {
            return version;
        }
    }
    // Bar jedna je neispravna, pa za poslednju ne treba ni pitati.
    n
}
