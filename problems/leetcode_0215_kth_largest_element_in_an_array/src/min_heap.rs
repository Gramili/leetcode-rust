//! Gomila od k najvećih do sada. Na vrhu je najmanji od njih, pa se za svaki
//! nov broj odmah vidi da li ulazi i koga izbacuje.

use std::cmp::Reverse;
use std::collections::BinaryHeap;

/// Vreme O(n log k), dodatna memorija O(k).
pub fn find_kth_largest(nums: Vec<i32>, k: i32) -> i32 {
    let (first, rest) = nums.split_at(k as usize);
    // BinaryHeap na vrhu drži najveći, a ovde treba najmanji: Reverse
    // okreće poređenje.
    let mut heap: BinaryHeap<_> = first.iter().map(|&x| Reverse(x)).collect();
    for &x in rest {
        // Vrh je k-ti najveći od svega viđenog. Gomila nikad nije prazna.
        let mut weakest = heap.peek_mut().unwrap();
        if x > weakest.0 {
            // Nov broj seda na mesto najslabijeg. Gomila se sama popravi
            // kad `weakest` nestane, na kraju kruga.
            *weakest = Reverse(x);
        }
    }
    heap.peek().unwrap().0
}
