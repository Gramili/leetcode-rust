//! Prebrojavanje u mapi: za svaki broj koliko puta se javlja.
//! Vreme O(n), dodatna memorija O(n).

use std::collections::HashMap;

pub fn single_number(nums: Vec<i32>) -> i32 {
    let distinct = nums.len() / 3 + 1;
    let mut counts: HashMap<i32, u32> = HashMap::with_capacity(distinct);
    for x in nums {
        *counts.entry(x).or_default() += 1;
    }
    // Svi ostali imaju 3; traži se jedini sa 1.
    counts
        .into_iter()
        .find(|&(_, count)| count == 1)
        .map(|(x, _)| x)
        .expect("usamljen broj postoji")
}
