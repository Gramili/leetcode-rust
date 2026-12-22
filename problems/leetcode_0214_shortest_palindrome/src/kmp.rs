//! Knut-Moris-Prat: obrnut tekst se čita kao da se u njemu traži s.

/// Početak koji je palindrom isti je i kad se čita unazad. Zato je on i
/// početak teksta s i kraj obrnutog s. Najduži takav je ono što je KMP-u
/// ostalo poklopljeno kad pročita poslednje slovo.
pub fn shortest_palindrome(s: String) -> String {
    /// Koliko se slova poklapa kad se pročita još jedno.
    fn step(
        word: &[u8],
        border: &[usize],
        mut len: usize, // koliko se poklapalo do sada
        letter: u8,
    ) -> usize {
        loop {
            if letter == word[len] {
                return len + 1;
            }
            if len == 0 {
                return 0; // ni prvo slovo ne odgovara
            }
            len = border[len - 1]; // sledeći kraći koji još može da uspe
        }
    }
    let word = s.as_bytes();

    // border[i]: najduži deo koji je i početak i kraj teksta word[..=i],
    // a nije ceo taj tekst
    let mut border = Vec::with_capacity(word.len());
    border.push(0);
    let mut len = 0;
    for &letter in word.iter().skip(1) {
        len = step(word, &border, len, letter);
        border.push(len);
    }

    // isto čitanje, ali sada stižu slova unazad; pune dužine može da
    // bude tek posle poslednjeg, pa word[len] uvek postoji
    let mut kept = 0;
    for &letter in word.iter().rev() {
        kept = step(word, &border, kept, letter);
    }

    // ostatak unazad, pa ceo s
    let mut result = Vec::with_capacity(2 * word.len() - kept);
    result.extend(word[kept..].iter().rev());
    result.extend(word);
    // samo ASCII slova, pa je rezultat sigurno ispravan tekst
    String::from_utf8(result).unwrap()
}
