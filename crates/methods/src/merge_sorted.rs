//! Više već uređenih izvora u jedan uređen.

use std::cmp::Reverse;
use std::collections::BinaryHeap;

/// Sve je u memoriji: nadoveži pa uredi. `sort` prepozna gotove uređene
/// delove i samo ih spaja, pa je to spajanje, a ne uređivanje ispočetka.
pub fn merge_all<T: Ord + Clone>(sources: &[Vec<T>]) -> Vec<T> {
    let mut all = sources.concat();
    all.sort();
    all
}

/// Izvori su tokovi (datoteke, mreža): u memoriji je po jedan zapis iz
/// svakog. O(n log k) vreme, O(k) memorija; k je broj izvora.
pub fn merge_streams<T: Ord, I: Iterator<Item = T>>(
    mut sources: Vec<I>,
) -> impl Iterator<Item = T> {
    // Najmanji od prvih zapisa je uvek na vrhu. Broj izvora uz zapis kaže
    // odakle treba uzeti sledeći, i čuva redosled kod jednakih.
    let mut heads: BinaryHeap<Reverse<(T, usize)>> = BinaryHeap::with_capacity(sources.len());
    for (i, source) in sources.iter_mut().enumerate() {
        heads.extend(source.next().map(|item| Reverse((item, i))));
    }
    std::iter::from_fn(move || {
        // `peek_mut` zameni vrh na mestu, što je jeftinije od pop pa push.
        let mut top = heads.peek_mut()?;
        let from = top.0.1;
        Some(match sources[from].next() {
            Some(item) => std::mem::replace(&mut *top, Reverse((item, from))).0.0,
            None => std::collections::binary_heap::PeekMut::pop(top).0.0,
        })
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn both_merge() {
        let sources = vec![vec![1, 4, 9], vec![], vec![2, 4], vec![0]];
        let expected = [0, 1, 2, 4, 4, 9];
        assert_eq!(merge_all(&sources), expected);
        let streams = sources.into_iter().map(Vec::into_iter).collect();
        assert_eq!(merge_streams(streams).collect::<Vec<_>>(), expected);
        assert_eq!(
            merge_streams(Vec::<std::vec::IntoIter<i32>>::new()).count(),
            0
        );
    }
}
