//! Tri obrtanja: ceo niz naopako, pa svaki od dva dela ispravi.

/// Vreme O(n), dodatna memorija O(1).
pub fn rotate(nums: &mut Vec<i32>, k: i32) {
    let k = k as usize % nums.len();
    // rep dođe na početak, ali naopako; isto važi i za ostatak
    nums.reverse();
    let (tail, rest) = nums.split_at_mut(k);
    tail.reverse();
    rest.reverse();
}
