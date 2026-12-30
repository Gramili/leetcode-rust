//! Doslovno ispisivanje: red po red, reč po reč.

/// Koliko puta cela rečenica stane na ekran.
pub fn words_typing(sentence: Vec<String>, rows: i32, cols: i32) -> i32 {
    let lengths: Vec<i32> = sentence.iter().map(|w| w.len() as i32).collect();
    let mut word = 0;
    let mut finished = 0;
    for _ in 0..rows {
        // slobodna mesta u ovom redu, od sledeće reči nadalje
        let mut free = cols;
        while lengths[word] <= free {
            // Iza reči ide i razmak. Kad je red tačno pun, razmaka nema, a
            // ostaje 0 mesta, pa nijedna reč više ne staje.
            free = (free - lengths[word] - 1).max(0);
            word += 1;
            if word == lengths.len() {
                word = 0;
                finished += 1;
            }
        }
    }
    finished
}
