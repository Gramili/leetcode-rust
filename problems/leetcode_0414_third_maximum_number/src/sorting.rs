//! Uređivanje: od najvećeg naniže, bez ponovljenih, pa treći po redu.

/// Vreme O(n log n), dodatna memorija O(log n).
pub fn third_max(mut nums: Vec<i32>) -> i32 {
    nums.sort_unstable_by(|a, b| b.cmp(a));
    // jednaki su posle uređivanja susedi, pa ih dedup ostavi po jednog
    nums.dedup();
    // manje od tri različita: zadatak tada traži najveći
    *nums.get(2).unwrap_or(&nums[0])
}
