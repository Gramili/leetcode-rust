//! Dva hipa okrenuta ka sredini; ko je izašao iz prozora, baca se tek
//! kad stigne na vrh. O(n log n) vremena, O(n) memorije.

use std::cmp::Reverse;
use std::collections::BinaryHeap;

/// Uz vrednost ide mesto: po njemu se vidi ko je izašao, i nema jednakih.
pub fn median_sliding_window(nums: Vec<i32>, k: i32) -> Vec<f64> {
    let (k, odd) = (k as usize, k % 2 == 1);
    // low: manja polovina prozora, kod neparnog k sa jednim više.
    let mut low: BinaryHeap<(i32, usize)> = BinaryHeap::new();
    let mut high: BinaryHeap<Reverse<(i32, usize)>> = BinaryHeap::new();
    let mut result = Vec::with_capacity(nums.len() - k + 1);
    for i in 0..nums.len() {
        let new = (nums[i], i);
        if i < k {
            // Prvi prozor se puni naizmenično; novi prođe kroz drugu
            // polovinu, pa tamo pređe onaj ko joj zaista pripada.
            if low.len() == high.len() {
                high.push(Reverse(new));
                low.extend(high.pop().map(|Reverse(x)| x));
            } else {
                low.push(new);
                high.extend(low.pop().map(Reverse));
            }
        } else {
            let old = (nums[i - k], i - k);
            // Vrh manje polovine je granica, i uvek je iz prozora.
            let border = low.peek().copied().unwrap_or(new);
            let (leaves_low, enters_low) = (old <= border, new < border);
            if enters_low {
                low.push(new);
            } else {
                high.push(Reverse(new));
            }
            // Broj važećih se menja samo kad su old i new sa raznih strana.
            if leaves_low && !enters_low {
                low.extend(high.pop().map(|Reverse(x)| x));
            } else if enters_low && !leaves_low {
                high.extend(low.pop().map(Reverse));
            }
            // Izašli smetaju tek na vrhu.
            while low.peek().is_some_and(|x| x.1 + k <= i) {
                low.pop();
            }
            while high.peek().is_some_and(|x| x.0.1 + k <= i) {
                high.pop();
            }
        }
        if i + 1 >= k {
            let lower = low.peek().map_or(0, |x| i64::from(x.0));
            let upper = match high.peek() {
                Some(x) if !odd => i64::from(x.0.0),
                _ => lower,
            };
            // Zbir dva i32 staje u i64, a svaki takav zbir je u f64 tačan.
            result.push((lower + upper) as f64 / 2.0);
        }
    }
    result
}
