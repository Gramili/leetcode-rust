//! Gomila: svaki red tabele zbirova je uređen, pa se redovi spajaju.

use std::cmp::Reverse;
use std::collections::BinaryHeap;
use std::collections::binary_heap::PeekMut;

pub fn k_smallest_pairs(nums1: Vec<i32>, nums2: Vec<i32>, k: i32) -> Vec<Vec<i32>> {
    let k = k as usize;
    let entry = |i: usize, j: usize| {
        // Reverse: na vrhu gomile treba da bude najmanji zbir
        Reverse((i64::from(nums1[i]) + i64::from(nums2[j]), i, j))
    };
    // u gomili je iz svakog otvorenog reda samo prvi neuzeti par
    let mut heap = BinaryHeap::from([entry(0, 0)]);
    let mut pairs = Vec::new();
    while pairs.len() < k {
        // prazna gomila: parova je manje od k, i svi su već uzeti
        let Some(mut top) = heap.peek_mut() else {
            break;
        };
        let Reverse((_, i, j)) = *top;
        pairs.push(vec![nums1[i], nums2[j]]);
        if j + 1 < nums2.len() {
            // sledeći iz istog reda dolazi pravo na mesto uzetog
            *top = entry(i, j + 1);
            drop(top);
        } else {
            PeekMut::pop(top);
        }
        // red ispod se otvara tek kad mu je početak došao na red
        if j == 0 && i + 1 < nums1.len() {
            heap.push(entry(i + 1, 0));
        }
    }
    pairs
}
