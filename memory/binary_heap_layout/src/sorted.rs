use std::collections::BinaryHeap;

pub fn run(nums: &[i32]) -> String {
    let heap = BinaryHeap::from(nums.to_vec());
    // Treći u nizu, a ne treći po veličini.
    let third = heap.iter().nth(2).copied().unwrap_or(0);
    let sorted = heap.into_sorted_vec();
    format!("{third}, {sorted:?}")
}
