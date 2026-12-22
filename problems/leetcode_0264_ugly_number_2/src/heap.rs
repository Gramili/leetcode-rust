//! Hip: najmanji kandidat izlazi, a ulaze njegova tri proizvoda.

use std::cmp::Reverse;
use std::collections::BinaryHeap;

/// Svaki ružan broj osim 1 je dva, tri ili pet puta neki manji ružan.
pub fn nth_ugly_number(n: i32) -> i32 {
    // Reverse: na vrhu treba najmanji. Kandidati prelaze i32.
    let mut heap = BinaryHeap::from([Reverse(1_i64)]);
    let mut last = 0;
    let mut found = 0;
    while let Some(Reverse(x)) = heap.pop() {
        if x == last {
            continue; // isti broj je stigao i drugim putem
        }
        last = x;
        found += 1;
        if found == n {
            break;
        }
        heap.extend([2, 3, 5].map(|p| Reverse(p * x)));
    }
    last as i32
}
