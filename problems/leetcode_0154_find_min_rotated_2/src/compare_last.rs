//! Polovljenje uz poređenje sa poslednjim; kod jednakih otpada poslednji.
//! Vreme O(n) u najgorem slučaju, obično O(log n). Memorija O(1).

use std::cmp::Ordering;

pub fn find_min(nums: Vec<i32>) -> i32 {
    // Najmanji je uvek u delu [low, high], sa oba kraja.
    let (mut low, mut high) = (0, nums.len() - 1);

    while low < high {
        let middle = low + (high - low) / 2;
        match nums[middle].cmp(&nums[high]) {
            // Prekid je desno od sredine, a sredina nije najmanja.
            Ordering::Greater => low = middle + 1,
            // Od sredine do kraja niz raste: sredina ostaje, desno otpada.
            Ordering::Less => high = middle,
            // Ne zna se na kojoj je strani prekid. Poslednji sme da
            // otpadne, jer je sredina ista vrednost i ostaje u delu.
            Ordering::Equal => high -= 1,
        }
    }
    nums[low]
}
