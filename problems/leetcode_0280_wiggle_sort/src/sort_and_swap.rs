//! Uredi niz, pa zameni drugi i treći, četvrti i peti, i tako redom.

/// O(n log n), u mestu.
pub fn wiggle_sort(nums: &mut Vec<i32>) {
    nums.sort_unstable();
    // Prvi ostaje, a iz svakog sledećeg para veći dolazi napred.
    for pair in nums[1..].chunks_exact_mut(2) {
        pair.swap(0, 1);
    }
}
