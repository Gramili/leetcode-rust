//! Rep na stranu: sačuvaj poslednjih k, pomeri ostale, vrati rep napred.

/// Vreme O(n), dodatna memorija O(k).
pub fn rotate(nums: &mut Vec<i32>, k: i32) {
    let n = nums.len();
    // pun krug od n mesta ne menja ništa
    let k = k as usize % n;
    // samo ovih k brojeva bi pomeranje pregazilo
    let tail = nums[n - k..].to_vec();
    nums.copy_within(..n - k, k);
    nums[..k].copy_from_slice(&tail);
}
