//! Prebroj, pa razvrstaj brojeve u kante: kanta c drži one koji se
//! javljaju tačno c puta. Zatim čitaj kante od najpunijeg broja naniže.

use std::collections::HashMap;

/// Vreme O(n), dodatna memorija O(n).
pub fn top_k_frequent(nums: Vec<i32>, k: i32) -> Vec<i32> {
    let mut count: HashMap<i32, usize> = HashMap::new();
    for x in nums {
        *count.entry(x).or_default() += 1;
    }
    // Niko se ne javlja češće od najčešćeg, pa dalje kante ne trebaju.
    let most = count.values().copied().max().unwrap_or(0);
    let mut buckets = vec![Vec::new(); most + 1];
    for (x, times) in count {
        buckets[times].push(x);
    }
    // Od poslednje kante ka prvoj, dok se ne skupi k brojeva.
    let by_count = buckets.into_iter().rev().flatten();
    by_count.take(k as usize).collect()
}
