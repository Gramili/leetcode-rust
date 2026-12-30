//! Prebroj, pa podeli parove oko k-tog mesta umesto da ih urediš.

use std::cmp::Reverse;
use std::collections::HashMap;

/// Vreme O(n), dodatna memorija O(d), d različitih brojeva.
pub fn top_k_frequent(nums: Vec<i32>, k: i32) -> Vec<i32> {
    let k = k as usize;
    let mut count: HashMap<i32, u32> = HashMap::new();
    for x in nums {
        *count.entry(x).or_default() += 1;
    }
    let mut pairs: Vec<(i32, u32)> = count.into_iter().collect();
    // Na mesto k − 1 dolazi k-ti najčešći, a ispred njega samo češći ili
    // jednako česti. Kad je k = d, to je poslednje mesto, i još postoji.
    pairs.select_nth_unstable_by_key(k - 1, |&(_, times)| Reverse(times));
    pairs.truncate(k);
    pairs.into_iter().map(|(x, _)| x).collect()
}
