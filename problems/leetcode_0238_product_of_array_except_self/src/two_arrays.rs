//! Dva niza: proizvod svega levo i svega desno, za svako mesto unapred.

/// Susedna mesta dele skoro sve činioce, pa se proizvod samo produžava.
pub fn product_except_self(nums: Vec<i32>) -> Vec<i32> {
    let n = nums.len();
    // levo od prvog i desno od poslednjeg nema ničega: prazan proizvod, 1
    let mut left = vec![1_i32; n];
    let mut right = vec![1_i32; n];
    for i in 1..n {
        left[i] = left[i - 1].wrapping_mul(nums[i - 1]);
    }
    for i in (1..n).rev() {
        right[i - 1] = right[i].wrapping_mul(nums[i]);
    }
    // sam broj nije ni u jednom od dva proizvoda
    let both = left.iter().zip(&right);
    both.map(|(l, r)| l.wrapping_mul(*r)).collect()
}
