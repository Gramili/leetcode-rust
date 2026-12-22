//! Brojanje: redni broj reči određuje sva njena slova.
//! Vreme O(n · 4ⁿ), dodatna memorija O(n).

pub fn letter_combinations(digits: String) -> Vec<String> {
    // Slova na tasterima telefona; cifra je indeks, a 0 i 1 nemaju slova.
    const KEYS: [&str; 10] = [
        "", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz",
    ];

    if digits.is_empty() {
        return Vec::new();
    }

    // Slova za svaku cifru ulaza, redom.
    let keys: Vec<&[u8]> = digits
        .bytes()
        .map(|digit| KEYS[usize::from(digit - b'0')].as_bytes())
        .collect();

    // Broj reči je proizvod: svaki izbor ide sa svakim.
    let total: usize = keys.iter().map(|letters| letters.len()).product();

    (0..total)
        .map(|index| {
            let mut word = String::with_capacity(keys.len());
            // Blok je broj uzastopnih reči sa istim slovom na tom mestu.
            let mut block = total;
            for letters in &keys {
                block /= letters.len();
                let slot = index / block % letters.len();
                word.push(char::from(letters[slot]));
            }
            word
        })
        .collect()
}
