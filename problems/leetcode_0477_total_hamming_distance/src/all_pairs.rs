//! Svaki par posebno: XOR označi razlike, a count_ones ih prebroji.

/// Zadatak 461, ponovljen za svaki par brojeva.
pub fn total_hamming_distance(nums: Vec<i32>) -> i32 {
    let mut total = 0;
    for (i, x) in nums.iter().enumerate() {
        // samo brojevi iza x, da se nijedan par ne uzme dvaput
        for y in &nums[i + 1..] {
            total += (x ^ y).count_ones() as i32;
        }
    }
    total
}
