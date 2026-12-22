//! Gruba sila: proveri sve podniske, od najduže ka najkraćoj.
//! Vreme O(n³), dodatna memorija O(1).

pub fn longest_palindrome(s: String) -> String {
    // Poredi krajeve, pa ide ka sredini. all staje na prvoj razlici.
    fn is_palindrome(part: &[u8]) -> bool {
        let n = part.len();
        (0..n / 2).all(|i| part[i] == part[n - 1 - i])
    }

    // Zadatak garantuje slova i cifre, pa je jedan bajt jedan znak.
    let bytes = s.as_bytes();
    let n = bytes.len();

    // Duže podniske idu prve. Zato je prvi nađeni palindrom i najduži,
    // i ne treba pamtiti najbolji do sada.
    for len in (1..=n).rev() {
        // Prozor dužine len može da počne na n - len + 1 mesta.
        for start in 0..=n - len {
            if is_palindrome(&bytes[start..start + len]) {
                return s[start..start + len].to_string();
            }
        }
    }

    // Samo za prazan tekst; jedno slovo je uvek palindrom.
    String::new()
}
