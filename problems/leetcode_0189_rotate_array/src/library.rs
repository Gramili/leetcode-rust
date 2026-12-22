//! Gotova metoda isečka: rotate_right.

/// Vreme O(n), dodatna memorija O(1).
pub fn rotate(nums: &mut Vec<i32>, k: i32) {
    // veći pomeraj od dužine metoda odbija, pa ide samo ostatak
    let k = k as usize % nums.len();
    nums.rotate_right(k);
}
