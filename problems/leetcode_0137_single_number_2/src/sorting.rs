//! Uređivanje: jednaki stoje zajedno, pa se niz čita u trojkama.
//! Vreme O(n log n), dodatna memorija O(1) (niz je naš).

pub fn single_number(mut nums: Vec<i32>) -> i32 {
    nums.sort_unstable();
    // Dok trojke počinju na mestima 0, 3, 6, ..., prvi i poslednji član
    // trojke su jednaki. Usamljen broj tu pravilnost prvi put pokvari.
    for triple in nums.chunks_exact(3) {
        if triple[0] != triple[2] {
            return triple[0];
        }
    }
    // Sve trojke su ispravne, pa je usamljen broj poslednji.
    nums[nums.len() - 1]
}
