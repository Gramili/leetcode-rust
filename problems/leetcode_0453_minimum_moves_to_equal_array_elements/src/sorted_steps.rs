//! Uređen niz je stepenište: svaka razlika suseda važi za sve iza nje.
//! Vreme O(n log n), dodatna memorija O(log n) za uređivanje.

pub fn min_moves(nums: Vec<i32>) -> i32 {
    let mut nums = nums;
    nums.sort_unstable();
    let mut moves = 0;
    for i in 1..nums.len() {
        // Visina stepenika. Nije veća od odgovora, pa staje u i32.
        let step = nums[i] - nums[i - 1];
        // Skidaju ga svi brojevi od mesta i do kraja, svaki posebno.
        moves += step * (nums.len() - i) as i32;
    }
    moves
}
