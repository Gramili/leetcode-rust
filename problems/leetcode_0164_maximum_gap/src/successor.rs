//! Za svaki broj traži najmanji veći od njega, prolazom kroz ceo niz.
//! Razlika do njega je jedan razmak iz uređenog niza. Vreme O(n²),
//! dodatna memorija O(1).

pub fn maximum_gap(nums: Vec<i32>) -> i32 {
    let mut best = 0;
    for &x in &nums {
        // Najmanji broj veći od x, ako ga ima: njegov sused u uređenom.
        let next = nums.iter().filter(|&&y| y > x).min();
        if let Some(&y) = next {
            best = best.max(y - x);
        }
    }
    best
}
