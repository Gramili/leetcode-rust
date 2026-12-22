//! Prolaz kroz ceo niz. Vreme O(n), dodatna memorija O(1).

pub fn search(nums: Vec<i32>, target: i32) -> i32 {
    nums.iter()
        // Prvo mesto na kom stoji traženi broj; None ako ga nema.
        .position(|&x| x == target)
        // Zadatak umesto None traži -1.
        .map_or(-1, |i| i as i32)
}
