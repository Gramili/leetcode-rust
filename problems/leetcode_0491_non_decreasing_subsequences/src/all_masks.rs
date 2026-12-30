//! Svi izbori mesta: uređeni idu u skup, a on zadrži po jedan od jednakih.

use std::collections::HashSet;

/// Vreme O(n · 2ⁿ), ma koliko podnizova na kraju ostalo.
pub fn find_subsequences(nums: Vec<i32>) -> Vec<Vec<i32>> {
    let mut found = HashSet::new();
    for mask in 0_u32..1 << nums.len() {
        // zadatak traži bar dva broja
        if mask.count_ones() < 2 {
            continue;
        }
        // bit i kaže da li se uzima broj sa mesta i; redosled ostaje
        let chosen: Vec<i32> = (0..nums.len())
            .filter(|i| mask >> i & 1 == 1)
            .map(|i| nums[i])
            .collect();
        // isti podniz može da stigne sa drugih mesta: skup ga odbije
        if chosen.is_sorted() {
            found.insert(chosen);
        }
    }
    found.into_iter().collect()
}
