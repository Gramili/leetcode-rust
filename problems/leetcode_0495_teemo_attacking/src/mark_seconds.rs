//! Svaka sekunda: otrovane sekunde idu u skup, pa se prebroje.
use std::collections::HashSet;

/// Skup ne pamti ponovljenu sekundu, pa preklapanje rešava sam.
pub fn find_poisoned_duration(time_series: Vec<i32>, duration: i32) -> i32 {
    let mut poisoned = HashSet::new();
    for start in time_series {
        // kraj ne pripada opsegu: napad u 1 na 2 sekunde je 1 i 2
        poisoned.extend(start..start + duration);
    }
    poisoned.len() as i32
}
