//! Oba kraja se pomeraju udesno dok ne postanu isti broj.

/// Odbacuje najniže bitove sve dok se krajevi razlikuju.
pub fn range_bitwise_and(left: i32, right: i32) -> i32 {
    let (mut low, mut high) = (left, right);
    let mut dropped = 0;
    // poredi se ceo ostatak, a ne samo poslednji bit: jednak poslednji
    // bit ne znači ništa dok iznad njega postoji razlika
    while low != high {
        low >>= 1;
        high >>= 1;
        dropped += 1;
    }
    // zajednički početak se vraća na svoje mesto, a za odbačenim
    // bitovima ostaju nule
    low << dropped
}
