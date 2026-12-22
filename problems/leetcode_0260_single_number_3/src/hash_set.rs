//! Skup brojeva koji su viđeni neparan broj puta: prvi put se dodaju,
//! drugi put brišu. Vreme O(n), dodatna memorija O(n).

use std::collections::HashSet;

pub fn single_number(nums: Vec<i32>) -> Vec<i32> {
    let mut odd = HashSet::with_capacity(nums.len() / 2 + 1);
    for x in nums {
        // `insert` vraća false ako je broj već bio u skupu: to je par.
        if !odd.insert(x) {
            odd.remove(&x);
        }
    }
    // Ostala su samo dva broja bez para, u bilo kom redosledu.
    odd.into_iter().collect()
}
