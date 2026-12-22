//! Monotoni red: čuvaju se samo mesta brojeva koji još mogu da budu
//! najveći. Vrednosti na njima opadaju, pa je odgovor uvek na čelu.

use std::collections::VecDeque;

/// Vreme O(n), dodatna memorija O(k).
pub fn max_sliding_window(nums: Vec<i32>, k: i32) -> Vec<i32> {
    let k = k as usize;
    let mut result = Vec::with_capacity(nums.len() + 1 - k);
    // Mesta, a ne vrednosti: iz mesta se vidi i ko je izašao iz prozora.
    let mut queue: VecDeque<usize> = VecDeque::with_capacity(k);
    for (i, &x) in nums.iter().enumerate() {
        // Prozor se pomera za jedno mesto, pa može da izađe samo jedan.
        if queue.front().is_some_and(|&at| at + k == i) {
            queue.pop_front();
        }
        // Stariji i manji više nikad ne može da bude najveći.
        while queue.back().is_some_and(|&at| nums[at] <= x) {
            queue.pop_back();
        }
        queue.push_back(i);
        // Od prvog celog prozora nadalje svaki korak daje jedan odgovor.
        if i + 1 >= k {
            result.push(nums[queue[0]]);
        }
    }
    result
}
