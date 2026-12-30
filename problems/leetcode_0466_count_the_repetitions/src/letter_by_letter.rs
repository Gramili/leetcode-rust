//! Slovo po slovo kroz ceo ponovljen tekst, bez ikakvog pamćenja.

/// Koliko puta se s2, ponovljen n2 puta, vadi iz s1 ponovljenog n1 puta.
pub fn get_max_repetitions(s1: String, n1: i32, s2: String, n2: i32) -> i32 {
    let (s1, s2) = (s1.as_bytes(), s2.as_bytes());
    // place: koje slovo reči s2 se čeka; words: koliko je celih s2 gotovo
    let (mut place, mut words) = (0, 0);
    for _ in 0..n1 {
        for &letter in s1 {
            // slovo koje se čeka uzima se čim naiđe
            if letter == s2[place] {
                place += 1;
                if place == s2.len() {
                    place = 0;
                    words += 1;
                }
            }
        }
    }
    // jedan traženi tekst troši n2 reči; započet se ne računa
    words / n2
}
