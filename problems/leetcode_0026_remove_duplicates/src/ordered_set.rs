//! Svi brojevi idu u uređen skup, pa se iz njega prepisuju nazad.
//! Vreme O(n log n), dodatna memorija O(n).

use std::collections::BTreeSet;

pub fn remove_duplicates(nums: &mut Vec<i32>) -> i32 {
    // Skup svaku vrednost čuva jednom, a čita se od najmanje ka najvećoj.
    let distinct: BTreeSet<i32> = nums.iter().copied().collect();

    // Vrati različite vrednosti na početak istog niza.
    for (slot, &value) in nums.iter_mut().zip(&distinct) {
        *slot = value;
    }

    distinct.len() as i32
}
