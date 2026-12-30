//! Najmanji levo unapred, a brojevi desno u uređenom skupu.
//! Vreme O(n log n), memorija O(n).

use std::collections::BTreeSet;

pub fn find132pattern(nums: Vec<i32>) -> bool {
    // lowest[j]: najmanji među brojevima od početka do mesta j.
    let mut lowest = nums.clone();
    for j in 1..lowest.len() {
        lowest[j] = lowest[j].min(lowest[j - 1]);
    }
    // Sredina ide zdesna nalevo, pa skup samo raste.
    let mut right = BTreeSet::new();
    for (&high, &low) in nums.iter().zip(&lowest).rev() {
        // Kad je low jednako high, levo nema manjeg, i razmak je prazan.
        // Donja granica preko high bi inače bila greška pri radu.
        if low < high && right.range(low + 1..high).next().is_some() {
            return true;
        }
        right.insert(high);
    }
    false
}
