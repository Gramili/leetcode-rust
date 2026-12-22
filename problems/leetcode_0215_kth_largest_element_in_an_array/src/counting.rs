//! Prebroj svaku vrednost, pa broj od najveće naniže dok se ne stigne do k.

/// Vreme O(n + R), dodatna memorija O(R), gde je R broj mogućih vrednosti.
pub fn find_kth_largest(nums: Vec<i32>, k: i32) -> i32 {
    // Iz zadatka: sve vrednosti su od −10.000 do 10.000.
    const LOWEST: i32 = -10_000;
    const VALUES: usize = 20_001;

    let mut count = [0; VALUES];
    for x in nums {
        count[(x - LOWEST) as usize] += 1;
    }
    // Koliko mesta još treba preći, od najveće vrednosti naniže.
    let mut left = k;
    for (at, &times) in count.iter().enumerate().rev() {
        left -= times;
        if left <= 0 {
            return at as i32 + LOWEST;
        }
    }
    unreachable!("k nije veće od broja elemenata")
}
