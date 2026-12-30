//! Bitovi: svaki prolaz odlučuje o jednom bitu odgovora, i svi se znaju.

/// Prolaz i pomera prvog za 2^i: sleva uvek, zdesna ako je bit i u n jedan.
pub fn last_remaining(n: i32) -> i32 {
    // jedinice na mestima 0, 2, 4...: to su prolazi sleva
    const FROM_LEFT: i32 = 0x5555_5555;
    // prolaza ima koliko i bitova ispod najvišeg
    let passes = n.ilog2();
    let below_top = (1 << passes) - 1;
    1 + ((n | FROM_LEFT) & below_top)
}
