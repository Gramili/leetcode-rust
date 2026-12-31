use std::collections::BinaryHeap;

pub fn run(nums: &[i32]) -> String {
    let mut heap = BinaryHeap::from(nums.to_vec());
    // Blok je pun, a 99 je veće od svih.
    heap.push(99);
    format!("{:?}", heap.as_slice())
}
