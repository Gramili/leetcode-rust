//! Skup od prvog niza; broj iz drugog se nađe i odmah ukloni.

use std::collections::HashSet;

/// Vreme u proseku O(m + n), dodatna memorija O(m).
pub fn intersection(nums1: Vec<i32>, nums2: Vec<i32>) -> Vec<i32> {
    // Ponavljanja u prvom nizu ovde nestaju sama.
    let mut waiting: HashSet<i32> = nums1.into_iter().collect();
    // remove vraća true samo ako je broj bio u skupu, a posle ga više
    // nema. Zato drugi primerak istog broja ne prolazi.
    nums2.into_iter().filter(|x| waiting.remove(x)).collect()
}
