//! Podeli niz po medijani: manja polovina na parna mesta, veća na neparna.

/// O(n), uz kopiju niza.
pub fn wiggle_sort(nums: &mut Vec<i32>) {
    let mut parts = nums.clone();
    let half = nums.len().div_ceil(2);
    // Prvih half su manji ili jednaki svima ostalima; red nije važan.
    parts.select_nth_unstable(half - 1);
    let (small, large) = parts.split_at(half);

    for (slot, &x) in nums.iter_mut().step_by(2).zip(small) {
        *slot = x;
    }
    for (slot, &x) in nums.iter_mut().skip(1).step_by(2).zip(large) {
        *slot = x;
    }
}
