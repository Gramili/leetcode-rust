//! Gomila po vrednosti. Broj koji je izašao iz prozora ostaje u njoj, a
//! baca se tek kad dođe na vrh.

use std::collections::BinaryHeap;

/// Vreme O(n log n), dodatna memorija O(n).
pub fn max_sliding_window(nums: Vec<i32>, k: i32) -> Vec<i32> {
    let k = k as usize;
    let mut result = Vec::with_capacity(nums.len() + 1 - k);
    // (vrednost, mesto); na vrhu je najveća, a od jednakih ona novija.
    let mut heap: BinaryHeap<(i32, usize)> = BinaryHeap::new();
    for (i, &x) in nums.iter().enumerate() {
        heap.push((x, i));
        // Prvih k − 1 brojeva još ne čini ceo prozor.
        if i + 1 < k {
            continue;
        }
        // Smeta samo onaj na vrhu. Ostali izašli ne menjaju odgovor.
        while heap.peek().is_some_and(|&(_, at)| at + k <= i) {
            heap.pop();
        }
        result.extend(heap.peek().map(|&(top, _)| top));
    }
    result
}
