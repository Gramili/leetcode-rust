//! Vraćanje unazad: jedna reč koja raste i skraćuje se, slovo po slovo.
//! Vreme O(n · 4ⁿ), dodatna memorija O(n).

pub fn letter_combinations(digits: String) -> Vec<String> {
    // Slova na tasterima telefona; cifra je indeks, a 0 i 1 nemaju slova.
    const KEYS: [&str; 10] = [
        "", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz",
    ];

    /// Dopunjava reč slovima za preostale cifre, na sve načine.
    fn extend(digits: &[u8], word: &mut String, found: &mut Vec<String>) {
        match digits {
            // Cifara više nema: reč je gotova. Ona se i dalje menja, pa se
            // u rezultat stavlja kopija.
            [] => found.push(word.clone()),

            [digit, rest @ ..] => {
                for letter in KEYS[usize::from(digit - b'0')].chars() {
                    // Izaberi slovo, reši ostatak, pa povuci izbor.
                    word.push(letter);
                    extend(rest, word, found);
                    word.pop();
                }
            }
        }
    }

    let mut found = Vec::new();
    // Za prazan ulaz bi rekurzija vratila jednu praznu reč.
    if !digits.is_empty() {
        extend(digits.as_bytes(), &mut String::new(), &mut found);
    }
    found
}
