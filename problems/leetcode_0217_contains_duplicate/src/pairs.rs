//! Svaki broj uporedi sa svima pre njega.

pub fn contains_duplicate(nums: Vec<i32>) -> bool {
    // Par se gleda jednom, kad naiđe njegov kasniji član. Zato se traži
    // samo levo od njega, a ne u celom nizu.
    (1..nums.len()).any(|i| nums[..i].contains(&nums[i]))
}
