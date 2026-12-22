//! Polovljenje sa tri ishoda: manje, veće ili pogodak.
//! Vreme O(log n), dodatna memorija O(1).

use std::cmp::Ordering;

pub fn search_insert(nums: Vec<i32>, target: i32) -> i32 {
    // Levo od low je sve manje, a od high nadalje sve veće.
    let (mut low, mut high) = (0, nums.len());

    while low < high {
        let middle = low + (high - low) / 2;
        match nums[middle].cmp(&target) {
            // I middle je premali: otpada sa levom polovinom.
            Ordering::Less => low = middle + 1,
            // middle je prevelik, a high ionako nije kandidat.
            Ordering::Greater => high = middle,
            Ordering::Equal => return middle as i32,
        }
    }

    // Nema ga. Granica između manjih i većih je baš mesto umetanja.
    low as i32
}
