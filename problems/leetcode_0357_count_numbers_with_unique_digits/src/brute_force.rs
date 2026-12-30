//! Gruba sila: svaki broj ispod 10ⁿ se rastavi na cifre.
//! Vreme O(10ⁿ) brojeva, dodatna memorija O(1).

pub fn count_numbers_with_unique_digits(n: i32) -> i32 {
    /// Jesu li sve cifre različite? Gleda ih zdesna nalevo.
    fn all_different(mut x: u32) -> bool {
        let mut seen = 0_u32; // bit d: cifra d je već viđena
        loop {
            let bit = 1 << (x % 10);
            if seen & bit != 0 {
                return false;
            }
            seen |= bit;
            x /= 10;
            // provera je na kraju, da bi i nula imala jednu cifru
            if x == 0 {
                return true;
            }
        }
    }

    let limit = 10_u32.pow(n as u32);
    (0..limit).filter(|&x| all_different(x)).count() as i32
}
