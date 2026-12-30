//! Odgovor bit po bit: probaj jedinicu, i traži par početaka koji je daje.

use std::collections::HashSet;

pub fn find_maximum_xor(nums: Vec<i32>) -> i32 {
    // Sva mesta na kojima se neki broj razlikuje od prvog. Iznad
    // najvišeg su svi isti, pa je tu XOR svakog para nula.
    let differ = nums.iter().fold(0, |all, x| all | (x ^ nums[0]));
    let mut answer = 0;
    let mut seen = HashSet::new();
    for bit in (0..i32::BITS - differ.leading_zeros()).rev() {
        // Odgovor je do sada tačan u svim višim bitovima. Proba: isti
        // ti bitovi, a na ovom mestu 1.
        let wanted = answer << 1 | 1;
        seen.clear();
        let possible = nums.iter().any(|x| {
            // Od broja ostaju samo bitovi do ovog mesta.
            let start = x >> bit;
            seen.insert(start);
            // a ^ b = wanted isto je što i b = a ^ wanted
            seen.contains(&(start ^ wanted))
        });
        // Para nema: na ovom mestu je 0, a viši bitovi ostaju.
        answer = answer << 1 | i32::from(possible);
    }
    answer
}
