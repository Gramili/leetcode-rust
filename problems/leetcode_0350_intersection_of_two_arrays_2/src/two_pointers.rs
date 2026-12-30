//! Uredi oba niza, pa idi kroz njih istovremeno; par se troši sa obe strane.

use std::cmp::Ordering;

/// Vreme O((m + n) log(m + n)), dodatna memorija O(1) pored odgovora.
pub fn intersect(mut nums1: Vec<i32>, mut nums2: Vec<i32>) -> Vec<i32> {
    nums1.sort_unstable();
    nums2.sort_unstable();
    let (mut i, mut j) = (0, 0);
    let mut answer = Vec::new();
    while i < nums1.len() && j < nums2.len() {
        match nums1[i].cmp(&nums2[j]) {
            // Manji nema para: u drugom nizu su odavde svi veći od njega.
            Ordering::Less => i += 1,
            Ordering::Greater => j += 1,
            // Po jedan primerak sa svake strane, i oba su potrošena.
            Ordering::Equal => {
                answer.push(nums1[i]);
                i += 1;
                j += 1;
            }
        }
    }
    answer
}
