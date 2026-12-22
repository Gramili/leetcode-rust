//! Prolaz kroz ceo niz. Vreme O(n), dodatna memorija O(1).

pub fn search(nums: Vec<i32>, target: i32) -> bool {
    // Pita se samo da li broj postoji, a ne i gde je. Za to isečak već
    // ima metodu, i ona poredi po nekoliko brojeva odjednom.
    nums.contains(&target)
}
