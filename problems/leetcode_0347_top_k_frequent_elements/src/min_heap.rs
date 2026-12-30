//! Prebroj, pa čuvaj gomilu od k najčešćih. Na vrhu je najređi od njih.

use std::cmp::Reverse;
use std::collections::{BinaryHeap, HashMap};

/// Vreme O(n + d log k), dodatna memorija O(d), d različitih brojeva.
pub fn top_k_frequent(nums: Vec<i32>, k: i32) -> Vec<i32> {
    let k = k as usize;
    let mut count: HashMap<i32, u32> = HashMap::new();
    for x in nums {
        *count.entry(x).or_default() += 1;
    }
    // Reverse okreće poređenje, pa je na vrhu najmanji broj pojavljivanja.
    let mut heap = BinaryHeap::with_capacity(k);
    for (x, times) in count {
        if heap.len() < k {
            heap.push(Reverse((times, x)));
            continue;
        }
        // Mesta više nema: nov ulazi samo ako je češći od najslabijeg.
        let mut weakest = heap.peek_mut().unwrap();
        if times > weakest.0.0 {
            *weakest = Reverse((times, x));
        }
    }
    heap.into_iter().map(|Reverse((_, x))| x).collect()
}
