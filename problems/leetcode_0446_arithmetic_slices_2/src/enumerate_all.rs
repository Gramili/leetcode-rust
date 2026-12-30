//! Nabrajanje: svaki par započne podniz, a svaki naredni broj na istom
//! koraku ga produži. Vreme O(n · 2ⁿ); memorija O(n).

pub fn number_of_arithmetic_slices(nums: Vec<i32>) -> i32 {
    // Korak između dva mesta, u 64 bita da ne prekorači.
    fn step(nums: &[i32], from: usize, to: usize) -> i64 {
        i64::from(nums[to]) - i64::from(nums[from])
    }

    /// Koliko ispravnih nastaje produžavanjem podniza koji se završava na
    /// mestu `last`, a ide korakom `wanted`.
    fn extend(nums: &[i32], last: usize, wanted: i64) -> i32 {
        let mut found = 0;
        for next in last + 1..nums.len() {
            if step(nums, last, next) == wanted {
                // ovaj jedan, i svi koji od njega nastaju
                found += 1 + extend(nums, next, wanted);
            }
        }
        found
    }

    let mut total = 0;
    for first in 0..nums.len() {
        for second in first + 1..nums.len() {
            // dva broja određuju korak, ali se sami ne računaju
            total += extend(&nums, second, step(&nums, first, second));
        }
    }
    total
}
