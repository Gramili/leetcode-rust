//! Skup viđenih, pa prozivka od 1 do n: ko se ne javi, nedostaje.
//! Vreme O(n) u proseku, dodatna memorija O(n).

use std::collections::HashSet;

pub fn find_disappeared_numbers(nums: Vec<i32>) -> Vec<i32> {
    let n = nums.len() as i32;

    // Ponovljen broj se u skup upisuje samo jednom, i to ne smeta.
    let present: HashSet<i32> = nums.into_iter().collect();

    // Prozivka ide redom, pa je i odgovor uređen.
    (1..=n).filter(|v| !present.contains(v)).collect()
}
