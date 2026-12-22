//! Dva reza: dovoljno je izostaviti prvu, pa poslednju kuću.

/// Prva i poslednja kuća su susedi, pa bar jedna od njih nije uzeta.
pub fn rob(nums: Vec<i32>) -> i32 {
    /// Najveći zbir u pravoj ulici, kao u zadatku 198.
    fn street(houses: &[i32]) -> i32 {
        let (mut before, mut best) = (0, 0);
        for value in houses {
            (before, best) = (best, best.max(before + value));
        }
        best
    }
    match &nums[..] {
        [] => 0,
        // ista kuća je i prva i poslednja, i sme da se uzme
        [only] => *only,
        [_, without_first @ ..] => {
            let without_last = &nums[..nums.len() - 1];
            street(without_last).max(street(without_first))
        }
    }
}
