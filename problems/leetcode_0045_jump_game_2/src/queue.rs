//! Pretraga u širinu: prvo sva mesta na jedan skok, pa na dva, pa na tri.
//! Vreme O(n), dodatna memorija O(n).

use std::collections::VecDeque;

pub fn jump(nums: Vec<i32>) -> i32 {
    let last = nums.len() - 1;

    // U redu su parovi: mesto i broj skokova do njega.
    let mut queue = VecDeque::from([(0, 0)]);
    // Prvo mesto koje još nije ušlo u red; sva pre njega jesu.
    let mut fresh = 1;

    while let Some((place, jumps)) = queue.pop_front() {
        if place == last {
            return jumps;
        }

        // Dodaju se samo nova mesta, pa svako uđe u red tačno jednom.
        let reach = (place + nums[place] as usize).min(last);
        while fresh <= reach {
            queue.push_back((fresh, jumps + 1));
            fresh += 1;
        }
    }
    unreachable!("zadatak garantuje da se stiže do kraja")
}
