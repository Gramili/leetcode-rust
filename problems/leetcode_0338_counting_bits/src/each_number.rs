//! Svaki broj posebno: briši najnižu jedinicu dok ne ostane nula.
//! Vreme O(n log n), bez dodatne memorije osim odgovora.

pub fn count_bits(n: i32) -> Vec<i32> {
    /// Koliko jedinica ima jedan broj.
    fn ones(mut rest: u32) -> i32 {
        let mut count = 0;
        while rest != 0 {
            // gasi tačno jednu jedinicu, onu krajnju desno
            rest &= rest - 1;
            count += 1;
        }
        count
    }

    // Raspon uključuje i nulu i n, pa je brojeva n + 1.
    (0..=n as u32).map(ones).collect()
}
