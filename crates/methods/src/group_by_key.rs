//! Zapisi sa istim ključem idu u istu grupu.

use std::collections::HashMap;
use std::hash::Hash;

/// Mapa ključ -> zapisi. O(n). Redosled u grupi ostaje kao u ulazu.
pub fn group_by_map<T, K: Hash + Eq>(
    items: impl IntoIterator<Item = T>,
    key: impl Fn(&T) -> K,
) -> HashMap<K, Vec<T>> {
    let mut groups: HashMap<K, Vec<T>> = HashMap::new();
    for item in items {
        groups.entry(key(&item)).or_default().push(item);
    }
    groups
}

/// Uredi po ključu, pa je svaka grupa isečak istog niza. O(n log n), bez
/// dodatne memorije. Za očuvan redosled u grupi koristi `sort_by_key`.
pub fn group_in_place<T, K: Ord>(
    items: &mut [T],
    key: impl Fn(&T) -> K,
) -> impl Iterator<Item = &[T]> {
    items.sort_unstable_by_key(&key);
    items.chunk_by(move |a, b| key(a) == key(b))
}

/// Kad treba samo broj (ili zbir), zapisi se ne čuvaju. O(n).
pub fn count_by<T, K: Hash + Eq>(
    items: impl IntoIterator<Item = T>,
    key: impl Fn(&T) -> K,
) -> HashMap<K, usize> {
    let mut counts = HashMap::new();
    for item in items {
        *counts.entry(key(&item)).or_default() += 1;
    }
    counts
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn groups_are_equal() {
        let mut items = vec![(2, 'a'), (1, 'b'), (2, 'c'), (3, 'd'), (1, 'e')];
        let map = group_by_map(items.clone(), |i| i.0);
        assert_eq!(map[&2], [(2, 'a'), (2, 'c')]);
        assert_eq!(count_by(&items, |i| i.0)[&1], 2);
        let sizes: Vec<_> = group_in_place(&mut items, |i| i.0)
            .map(|g| (g[0].0, g.len()))
            .collect();
        assert_eq!(sizes, [(1, 2), (2, 2), (3, 1)]);
    }
}
