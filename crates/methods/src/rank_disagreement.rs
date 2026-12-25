//! Koliko se dva redosleda ne slažu, i koliko kasnijih zapisa je manje od svakog.

use std::collections::HashMap;
use std::hash::Hash;

/// Za svako mesto koliko je **kasnijih** ključeva strogo manje. Jednaki se ne broje.
/// Za „koliko ranijih je bolje“ okreni niz, pa okreni i rezultat.
pub fn smaller_after<K: Ord>(keys: &[K]) -> Vec<usize> {
    let mut counts = vec![0; keys.len()];
    let mut order: Vec<usize> = (0..keys.len()).collect();
    let mut merged = Vec::with_capacity(keys.len());
    // Spajanje odozdo: delovi dužine 1, 2, 4... su uređeni po ključu.
    let mut width = 1;
    while width < keys.len() {
        merged.clear();
        for pair in order.chunks(2 * width) {
            let (left, right) = pair.split_at(width.min(pair.len()));
            let mut taken = 0;
            for &i in left {
                // Svi iz desnog dela koji su manji od ovog stoje iza njega u nizu.
                while taken < right.len() && keys[right[taken]] < keys[i] {
                    merged.push(right[taken]);
                    taken += 1;
                }
                counts[i] += taken;
                merged.push(i);
            }
            merged.extend_from_slice(&right[taken..]);
        }
        std::mem::swap(&mut order, &mut merged);
        width *= 2;
    }
    counts
}

/// Broj parova koji stoje obrnuto. Nula za uređen niz, n(n-1)/2 za opadajući.
pub fn inversions<K: Ord>(keys: &[K]) -> u64 {
    smaller_after(keys).iter().map(|&c| c as u64).sum()
}

/// Koji deo parova se ne slaže: 0 je isti redosled, a 1 sasvim obrnut. Gledaju se samo
/// stavke iz oba spiska. `None` kad su zajedničke manje od dve; stavke su jedinstvene.
pub fn disagreement<T: Eq + Hash>(a: &[T], b: &[T]) -> Option<f64> {
    let place: HashMap<&T, usize> = b.iter().enumerate().map(|(i, x)| (x, i)).collect();
    let common: Vec<usize> = a.iter().filter_map(|x| place.get(x).copied()).collect();
    let n = common.len() as u64;
    (n >= 2).then(|| inversions(&common) as f64 / (n * (n - 1) / 2) as f64)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn matches_comparing_every_pair() {
        let mut seed = 5u64;
        for n in 0..70 {
            for limit in [3, 1_000] {
                let keys: Vec<u64> = (0..n)
                    .map(|_| {
                        seed ^= seed << 13;
                        seed ^= seed >> 7;
                        seed ^= seed << 17;
                        seed % limit
                    })
                    .collect();
                let expected: Vec<usize> = (0..n)
                    .map(|i| keys[i + 1..].iter().filter(|k| **k < keys[i]).count())
                    .collect();
                assert_eq!(smaller_after(&keys), expected);
            }
        }
    }

    #[test]
    fn total_does_not_fit_in_32_bits() {
        let falling: Vec<u32> = (0..100_000).rev().collect();
        assert_eq!(inversions(&falling), 100_000 * 99_999 / 2);
    }

    #[test]
    fn compares_two_rankings() {
        assert_eq!(disagreement(&["a", "b", "c"], &["a", "b", "c"]), Some(0.0));
        assert_eq!(disagreement(&["a", "b", "c"], &["c", "b", "a"]), Some(1.0));
        // „x“ i „y“ nisu u oba spiska, pa se ne računaju; obrnut je samo par a, b.
        let half = disagreement(&["a", "x", "b", "c"], &["b", "a", "c", "y"]);
        assert_eq!(half, Some(1.0 / 3.0));
        assert_eq!(disagreement(&["a"], &["a"]), None);
    }
}
