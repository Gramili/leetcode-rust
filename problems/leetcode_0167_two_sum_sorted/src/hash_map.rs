//! Kao Two Sum: mapa viđenih brojeva. O(n) vreme, ali O(n) memorija,
//! a zadatak dozvoljava samo O(1).
use std::collections::HashMap;

pub fn two_sum(numbers: Vec<i32>, target: i32) -> Vec<i32> {
    let mut seen = HashMap::with_capacity(numbers.len());
    for (i, &x) in numbers.iter().enumerate() {
        if let Some(&j) = seen.get(&(target - x)) {
            return vec![j as i32 + 1, i as i32 + 1];
        }
        // Upis posle pretrage: broj ne nalazi samog sebe.
        seen.entry(x).or_insert(i);
    }
    vec![]
}
