//! Dve uređene polovine, svaka u svom BTreeSet, pa se izašli stvarno briše.
//! O(n log k) vremena, O(k) memorije.

use std::collections::BTreeSet;

/// Uz vrednost ide mesto, jer skup dva ista člana ne čuva.
pub fn median_sliding_window(nums: Vec<i32>, k: i32) -> Vec<f64> {
    let (k, odd) = (k as usize, k % 2 == 1);
    let mut first: Vec<(i32, usize)> = Vec::with_capacity(k);
    first.extend(nums[..k].iter().zip(0..).map(|(&x, i)| (x, i)));
    first.sort_unstable();
    // Manja polovina ima kod neparnog k jedan broj više.
    let upper_half = first.split_off(k.div_ceil(2));
    let mut high: BTreeSet<_> = upper_half.into_iter().collect();
    let mut low: BTreeSet<_> = first.into_iter().collect();
    let mut result = Vec::with_capacity(nums.len() - k + 1);
    for i in k..=nums.len() {
        // Zapiši sredinu prozora koji se završava ispred mesta i.
        let lower = low.last().map_or(0, |x| i64::from(x.0));
        let upper = match high.first() {
            Some(x) if !odd => i64::from(x.0),
            _ => lower,
        };
        // Zbir dva i32 staje u i64, a svaki takav zbir je u f64 tačan.
        result.push((lower + upper) as f64 / 2.0);
        if i == nums.len() {
            break;
        }
        // Novi prođe kroz obe polovine: gornja vrati svog najmanjeg.
        high.insert((nums[i], i));
        low.extend(high.pop_first());
        // Sada low ima jednog viška. Ako izašli nije u njoj, taj višak
        // ide gore, a izašli se briše tamo.
        let old = (nums[i - k], i - k);
        if !low.remove(&old) {
            high.extend(low.pop_last());
            high.remove(&old);
        }
    }
    result
}
