//! Od polovine: broj bez poslednje cifre je manji, i već je rešen.
//! Vreme O(n), bez dodatne memorije osim odgovora.

pub fn count_bits(n: i32) -> Vec<i32> {
    let mut answer = vec![0; n as usize + 1];
    // Mesto 0 ostaje nula: od njega kreću svi ostali.
    for i in 1..answer.len() {
        // i / 2 je isti zapis bez poslednje cifre, a ona je i % 2.
        answer[i] = answer[i / 2] + (i % 2) as i32;
    }
    answer
}
