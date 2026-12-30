//! XOR ostavi jedinice samo na mestima razlike, pa se one brišu redom.

/// Broj krugova je broj razlika, a ne broj bitova.
pub fn hamming_distance(x: i32, y: i32) -> i32 {
    // isti bitovi daju 0, različiti 1
    let mut diff = x ^ y;
    let mut count = 0;
    while diff != 0 {
        // oduzimanje menja samo deo od najniže jedinice nadesno, a
        // presek taj deo obriše
        diff &= diff - 1;
        count += 1;
    }
    count
}
