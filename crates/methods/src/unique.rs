//! Svaki zapis samo jednom.

use std::collections::HashSet;
use std::hash::Hash;

/// Redosled nije važan: uredi, pa izbaci susedne jednake. O(n log n), bez
/// dodatne memorije.
pub fn sort_unique<T: Ord>(items: &mut Vec<T>) {
    items.sort_unstable();
    items.dedup();
}

/// Ostaje prvo pojavljivanje, a redosled se ne menja. O(n), uz skup
/// viđenih ključeva.
pub fn keep_first<T, K: Hash + Eq>(items: &mut Vec<T>, key: impl Fn(&T) -> K) {
    let mut seen = HashSet::new();
    // `insert` vraća `false` kad je ključ već bio tu.
    items.retain(|item| seen.insert(key(item)));
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn removes_repeats() {
        let mut a = vec![3, 1, 3, 2, 1];
        let mut b = a.clone();
        sort_unique(&mut a);
        keep_first(&mut b, |&x| x);
        assert_eq!((a, b), (vec![1, 2, 3], vec![3, 1, 2]));
    }
}
