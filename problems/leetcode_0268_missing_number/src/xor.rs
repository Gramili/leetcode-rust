//! XOR svih mesta i svih brojeva: sve što ima par se poništi.

/// Mesta su 0..n, a brojevi 0..=n bez jednog. Par nema samo on.
pub fn missing_number(nums: Vec<i32>) -> i32 {
    // broj n nema svoje mesto u nizu, pa se dodaje na početku
    let n = nums.len() as i32;
    nums.iter().zip(0..).fold(n, |acc, (&x, i)| acc ^ i ^ x)
}
