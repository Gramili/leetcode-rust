//! Monotoni stek i mapa: odgovor se nađe za sve brojeve odjednom.
use std::collections::HashMap;

/// Na steku čekaju brojevi koji još nisu videli većeg.
pub fn next_greater_element(nums1: Vec<i32>, nums2: Vec<i32>) -> Vec<i32> {
    let mut next = HashMap::with_capacity(nums2.len());
    let mut waiting: Vec<i32> = Vec::new();
    for x in nums2 {
        while let Some(&top) = waiting.last() {
            if top > x {
                break; // ispod su samo još veći
            }
            // x je prvi veći koji je naišao posle broja na vrhu
            next.insert(top, x);
            waiting.pop();
        }
        waiting.push(x);
    }
    // ko je ostao da čeka, nije ni upisan
    nums1
        .iter()
        .map(|x| next.get(x).copied().unwrap_or(-1))
        .collect()
}
