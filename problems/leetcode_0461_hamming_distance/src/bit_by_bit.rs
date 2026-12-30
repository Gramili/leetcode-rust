//! Bit po bit: porede se poslednji bitovi, pa se oba broja pomere udesno.

/// Staje čim su ostaci jednaki, jer dalje nema razlike.
pub fn hamming_distance(x: i32, y: i32) -> i32 {
    // bez znaka, da pomeranje udesno dopisuje nule, a ne znak
    let (mut x, mut y) = (x as u32, y as u32);
    let mut count = 0;
    while x != y {
        // poredi se samo mesto koje je trenutno poslednje
        if x & 1 != y & 1 {
            count += 1;
        }
        // oba broja idu zajedno, inače bi se poredila različita mesta
        x >>= 1;
        y >>= 1;
    }
    count
}
