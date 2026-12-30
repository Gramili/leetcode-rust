//! Uredi oba niza, izbaci ponavljanja, pa idi kroz njih istovremeno.

use std::cmp::Ordering;

/// Vreme O((m + n) log(m + n)), dodatna memorija O(1) pored odgovora.
pub fn intersection(mut nums1: Vec<i32>, mut nums2: Vec<i32>) -> Vec<i32> {
    // Od niza napravi uređen skup: dedup briše samo susedne jednake.
    for nums in [&mut nums1, &mut nums2] {
        nums.sort_unstable();
        nums.dedup();
    }
    let (mut i, mut j) = (0, 0);
    let mut answer = Vec::new();
    while i < nums1.len() && j < nums2.len() {
        match nums1[i].cmp(&nums2[j]) {
            // Manji nema para: u drugom nizu su odavde svi veći od njega.
            Ordering::Less => i += 1,
            Ordering::Greater => j += 1,
            Ordering::Equal => {
                answer.push(nums1[i]);
                i += 1;
                j += 1;
            }
        }
    }
    answer
}
