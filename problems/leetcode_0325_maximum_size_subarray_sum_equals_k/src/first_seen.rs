//! Mapa: za svaki prefiksni zbir pamti se samo prvo mesto gde se pojavio.

use std::collections::HashMap;

/// O(n) očekivano, jedan prolaz.
pub fn max_sub_array_len(nums: Vec<i32>, k: i32) -> i32 {
    let mut first = HashMap::with_capacity(nums.len() + 1);
    // pre prvog broja zbir je 0
    first.insert(0, 0);
    let (mut sum, mut best) = (0, 0);
    for (x, at) in nums.into_iter().zip(1..) {
        sum += x;
        // Kasnije mesto sa istim zbirom daje samo kraće delove,
        // pa se zapisano ne menja.
        first.entry(sum).or_insert(at);
        // razlika van opsega i32 sigurno nije nijedan raniji zbir
        let start = sum.checked_sub(k).and_then(|rest| first.get(&rest));
        if let Some(start) = start {
            best = best.max(at - start);
        }
    }
    best
}
