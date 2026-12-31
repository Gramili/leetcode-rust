use std::collections::BinaryHeap;

pub fn run(nums: &[i32]) -> String {
    let heap = BinaryHeap::from(nums.to_vec());
    let a = heap.as_slice();
    let mut i = 0;
    // Dok postoji bar levo dete, siđi u veće od dva.
    while 2 * i + 1 < a.len() {
        let left = 2 * i + 1;
        let right = left + 1;
        let go_right = right < a.len() && a[right] > a[left];
        i = if go_right { right } else { left };
    }
    let parent = (i - 1) / 2;
    format!("dno {i}, roditelj {parent}")
}
