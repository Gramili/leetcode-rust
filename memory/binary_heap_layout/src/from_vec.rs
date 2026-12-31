use std::collections::BinaryHeap;

pub fn run(nums: &[i32]) -> String {
    let list = nums.to_vec();
    // Preuzima blok, i samo ispremešta brojeve u njemu.
    let heap = BinaryHeap::from(list);
    let order = heap.into_vec();
    format!("{order:?}")
}
