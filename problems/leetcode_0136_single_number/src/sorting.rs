//! Uređivanje: posle njega jednaki stoje jedan do drugog, pa se niz čita
//! u parovima. Vreme O(n log n), dodatna memorija O(1) (niz je naš).

pub fn single_number(mut nums: Vec<i32>) -> i32 {
    nums.sort_unstable();
    // Parovi su na mestima (0, 1), (2, 3), ... sve dok se ne naiđe na
    // usamljen broj. Od njega dalje se parovi pomere za jedno mesto.
    for pair in nums.chunks_exact(2) {
        if pair[0] != pair[1] {
            return pair[0];
        }
    }
    // Svi parovi su ispravni, pa je usamljen broj poslednji.
    nums[nums.len() - 1]
}
