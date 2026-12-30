//! Broje se mesta na kojima se smer menja: vrhovi i doline, i oba kraja.
//! Jedan prolaz, O(n) vremena i O(1) memorije.

use std::cmp::Ordering;

pub fn wiggle_max_length(nums: Vec<i32>) -> i32 {
    // Prvi broj se uvek računa. Smera još nema.
    let mut count = 1;
    let mut direction = Ordering::Equal;
    for pair in nums.windows(2) {
        let step = pair[1].cmp(&pair[0]);
        // Ravan korak se preskače, a stari smer ostaje zapamćen.
        if step != Ordering::Equal && step != direction {
            count += 1;
            direction = step;
        }
    }
    count
}
