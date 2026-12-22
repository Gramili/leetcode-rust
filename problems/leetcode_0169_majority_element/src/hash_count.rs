//! Brojač po vrednosti u HashMap; staje čim neki pređe polovinu.
//! Vreme O(n), dodatna memorija O(n).

use std::collections::HashMap;

pub fn majority_element(nums: Vec<i32>) -> i32 {
    let half = nums.len() / 2;
    let mut counts: HashMap<i32, usize> = HashMap::with_capacity(nums.len());
    for &x in &nums {
        let count = counts.entry(x).or_default();
        *count += 1;
        // Prvi koji pređe polovinu je jedini koji to može.
        if *count > half {
            return x;
        }
    }
    unreachable!("zadatak garantuje da većinski element postoji")
}
