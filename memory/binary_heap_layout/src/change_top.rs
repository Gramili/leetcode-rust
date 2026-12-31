use std::collections::BinaryHeap;

pub fn run(nums: &[i32]) -> String {
    let mut heap = BinaryHeap::from(nums.to_vec());
    if let Some(mut top) = heap.peek_mut() {
        // Na vrhu je sada najmanji broj.
        *top = 0;
    }
    format!("{:?}", heap.as_slice())
}
