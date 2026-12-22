//! Krugovi: broj istisne onog ko stoji na njegovom mestu, pa on sledećeg.

use std::mem::swap;

/// Vreme O(n), dodatna memorija O(1).
pub fn rotate(nums: &mut Vec<i32>, k: i32) {
    let n = nums.len();
    let k = k as usize % n;
    let (mut start, mut placed) = (0, 0);
    // krugova ima koliko je NZD(n, k); brojanje ga čini nepotrebnim
    while placed < n {
        let mut hand = nums[start];
        let mut at = start;
        loop {
            at += k;
            // preko kraja se ide ponovo od početka
            if at >= n {
                at -= n;
            }
            // broj iz ruke seda, a onaj koji je tu stajao ide u ruku
            swap(&mut hand, &mut nums[at]);
            placed += 1;
            if at == start {
                break;
            }
        }
        start += 1;
    }
}
