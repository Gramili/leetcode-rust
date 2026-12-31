//! Hafmanove dužine preko gomile: dva najređa su uvek pri vrhu.
//! O(k log k) za k različitih slova.

use std::cmp::Reverse;
use std::collections::BinaryHeap;

/// Za svako slovo dužina zapisa u bitovima; 0 za slovo kog nema.
pub fn code_lengths(counts: &[u64]) -> Vec<u32> {
    let mut lengths = vec![0; counts.len()];
    let occurs = |&i: &usize| counts[i] > 0;
    let used: Vec<usize> = (0..counts.len()).filter(occurs).collect();
    // Jedino slovo nema para, a zapis od nula bitova se ne vidi.
    if let [only] = used[..] {
        lengths[only] = 1;
        return lengths;
    }
    // `BinaryHeap` daje najveći, a `Reverse` okrene poredak.
    let mut heap: BinaryHeap<Reverse<(u64, usize)>> = used
        .iter()
        .enumerate()
        .map(|(id, &i)| Reverse((counts[i], id)))
        .collect();
    let mut parent = vec![0; used.len()];
    while heap.len() > 1 {
        let Reverse((first, a)) = heap.pop().unwrap();
        // Drugi se ne vadi, nego se na njegovo mesto upiše zbir.
        let mut top = heap.peek_mut().unwrap();
        let Reverse((second, b)) = *top;
        let joined = parent.len();
        *top = Reverse((first + second, joined));
        parent[a] = joined;
        parent[b] = joined;
        parent.push(0);
    }
    write_depths(&parent, &used, &mut lengths);
    lengths
}

/// Roditelj uvek ima veći broj od deteta, pa se ide od korena unazad.
fn write_depths(parent: &[usize], used: &[usize], lengths: &mut [u32]) {
    let mut depth = vec![0; parent.len()];
    for id in (0..parent.len().saturating_sub(1)).rev() {
        depth[id] = depth[parent[id]] + 1;
    }
    for (id, &i) in used.iter().enumerate() {
        lengths[i] = depth[id];
    }
}
