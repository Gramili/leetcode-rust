//! Sortiranje, pa dva pokazivača koja se sa obe strane približavaju cilju.
//! Vreme O(n²), dodatna memorija O(1).

use std::cmp::Ordering;

pub fn three_sum_closest(nums: Vec<i32>, target: i32) -> i32 {
    let mut nums = nums;
    nums.sort_unstable();

    let mut best = nums[0] + nums[1] + nums[2];

    // Posle prvog broja moraju da ostanu još bar dva.
    for i in 0..nums.len() - 2 {
        let (mut l, mut r) = (i + 1, nums.len() - 1);

        while l < r {
            let sum = nums[i] + nums[l] + nums[r];

            // Svaki zbir na koji se naiđe je kandidat, ne samo tačan.
            if sum.abs_diff(target) < best.abs_diff(target) {
                best = sum;
            }

            match sum.cmp(&target) {
                // Sa manjim desnim bi zbir bio još manji, dakle i dalji.
                Ordering::Less => l += 1,
                // Sa većim levim bi zbir bio još veći, dakle i dalji.
                Ordering::Greater => r -= 1,
                // Rastojanje je nula, a bliže od toga ne postoji.
                Ordering::Equal => return sum,
            }
        }
    }

    best
}
