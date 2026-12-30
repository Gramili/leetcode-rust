//! Gomila: redovi su uređeni, pa se spajaju dok ne izađe k-ti broj.

use std::cmp::Reverse;
use std::collections::BinaryHeap;
use std::collections::binary_heap::PeekMut;

pub fn kth_smallest(matrix: Vec<Vec<i32>>, k: i32) -> i32 {
    // iz svakog otvorenog reda samo prvi neuzeti broj, i njegovo mesto
    let mut heap = BinaryHeap::from([Reverse((matrix[0][0], 0, 0))]);
    // prvih k - 1 brojeva se samo skine
    for _ in 1..k {
        let mut top = heap.peek_mut().expect("k nije veće od broja polja");
        let Reverse((_, row, column)) = *top;
        if let Some(&next) = matrix[row].get(column + 1) {
            // sledeći iz istog reda dolazi pravo na mesto uzetog
            *top = Reverse((next, row, column + 1));
            drop(top);
        } else {
            PeekMut::pop(top);
        }
        // red ispod se otvara tek kad je početak ovog reda uzet
        if column == 0 && row + 1 < matrix.len() {
            heap.push(Reverse((matrix[row + 1][0], row + 1, 0)));
        }
    }
    heap.peek().expect("k nije veće od broja polja").0.0
}
