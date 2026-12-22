//! Linija staje samo na levim ivicama i na desnoj ivici trenutno najviše
//! zgrade. Završene zgrade ostaju u gomili dok ne dođu na vrh.

use std::collections::BinaryHeap;

/// Vreme O(n log n), dodatna memorija O(n).
pub fn get_skyline(buildings: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    // Zgrade iz zadatka su već uređene po levoj ivici.
    let mut coming = buildings.iter().peekable();
    // (visina, desna ivica); na vrhu je najviša.
    let mut heap: BinaryHeap<(i32, i32)> = BinaryHeap::new();
    let mut outline: Vec<Vec<i32>> = Vec::new();
    loop {
        // Dok najviša traje, samo nova zgrada može nešto da promeni.
        let x = match (coming.peek(), heap.peek()) {
            (Some(b), Some(&(_, right))) => right.min(b[0]),
            (Some(b), None) => b[0],
            (None, Some(&(_, right))) => right,
            (None, None) => return outline,
        };
        // Prvo uđu sve koje ovde počinju, pa se nula između dve zgrade
        // koje se dodiruju nikad ne vidi.
        while let Some(b) = coming.next_if(|b| b[0] == x) {
            heap.push((b[2], b[1]));
        }
        // Završena smeta samo na vrhu. One ispod ne menjaju odgovor.
        while heap.peek().is_some_and(|&(_, right)| right <= x) {
            heap.pop();
        }
        let height = heap.peek().map_or(0, |&(height, _)| height);
        if outline.last().map_or(0, |point| point[1]) != height {
            outline.push(vec![x, height]);
        }
    }
}
