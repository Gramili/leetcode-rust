//! XOR označi mesta razlike, a gotova metoda prebroji jedinice.

/// Bez petlje i bez grananja: isto vreme za svaki par brojeva.
pub fn hamming_distance(x: i32, y: i32) -> i32 {
    // count_ones vraća u32, a zadatak traži i32; rezultat je najviše 32
    (x ^ y).count_ones() as i32
}
