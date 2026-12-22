//! Uredi ceo niz, pa pročitaj jedno mesto.

/// Vreme O(n log n), dodatna memorija O(log n).
pub fn find_kth_largest(mut nums: Vec<i32>, k: i32) -> i32 {
    // Jednake vrednosti se ne razlikuju, pa stabilnost nije potrebna.
    nums.sort_unstable();
    // Rastući redosled: najveći je poslednji, a k-ti najveći k-ti od kraja.
    nums[nums.len() - k as usize]
}
