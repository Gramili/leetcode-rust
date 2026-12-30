//! Prebroj kraći niz u mapi, pa svaki par iz dužeg skini sa brojača.

use std::collections::HashMap;

/// Vreme u proseku O(m + n), dodatna memorija O(min(m, n)).
pub fn intersect(nums1: Vec<i32>, nums2: Vec<i32>) -> Vec<i32> {
    // Mapa se pravi od kraćeg, pa je manja. Rezultat je isti.
    let (short, long) = if nums1.len() <= nums2.len() {
        (nums1, nums2)
    } else {
        (nums2, nums1)
    };
    let mut left: HashMap<i32, u32> = HashMap::new();
    for x in short {
        *left.entry(x).or_default() += 1;
    }
    let mut answer = Vec::new();
    for x in long {
        // Nema ga u mapi, ili su svi njegovi primerci već upareni.
        if let Some(times @ 1..) = left.get_mut(&x) {
            *times -= 1;
            answer.push(x);
        }
    }
    answer
}
