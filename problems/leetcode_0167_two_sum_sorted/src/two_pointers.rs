//! Dva pokazivača sa krajeva: zbir kaže koji kraj da se pomeri.
//! O(n) vreme, O(1) memorija.
use std::cmp::Ordering;

pub fn two_sum(numbers: Vec<i32>, target: i32) -> Vec<i32> {
    // n ≥ 2 po uslovu zadatka.
    let (mut l, mut r) = (0, numbers.len() - 1);
    while l < r {
        match (numbers[l] + numbers[r]).cmp(&target) {
            // Premalo: numbers[l] ni sa najvećim ne stiže.
            Ordering::Less => l += 1,
            // Previše: numbers[r] ni sa najmanjim ne pada.
            Ordering::Greater => r -= 1,
            Ordering::Equal => return vec![l as i32 + 1, r as i32 + 1],
        }
    }
    vec![]
}
