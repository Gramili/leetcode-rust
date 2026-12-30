//! Gruba sila: nađi par u drugom nizu i odmah ga precrtaj.

/// Vreme O(m · n), dodatna memorija O(1) pored odgovora.
pub fn intersect(nums1: Vec<i32>, mut nums2: Vec<i32>) -> Vec<i32> {
    let mut answer = Vec::new();
    for x in nums1 {
        if let Some(at) = nums2.iter().position(|&y| y == x) {
            // Iskorišćen primerak se uklanja. Na njegovo mesto dolazi
            // poslednji, jer red ovde ništa ne znači.
            nums2.swap_remove(at);
            answer.push(x);
        }
    }
    answer
}
