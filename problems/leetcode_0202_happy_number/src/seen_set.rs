//! Pamti sve brojeve kroz koje se prošlo; ponovljen broj znači krug.

use std::collections::HashSet;

/// Ide dok ne stigne do 1 ili do broja koji je već bio.
pub fn is_happy(n: i32) -> bool {
    /// Zbir kvadrata cifara.
    fn step(mut n: i32) -> i32 {
        let mut sum = 0;
        while n > 0 {
            let digit = n % 10;
            sum += digit * digit;
            n /= 10;
        }
        sum
    }

    let mut seen = HashSet::new();
    let mut at = n;
    // `insert` vraća false kad je broj već u skupu. Porediti samo sa
    // početnim brojem nije dovoljno: krug ne mora da prođe kroz njega
    while at != 1 && seen.insert(at) {
        at = step(at);
    }
    at == 1
}
