//! Zamena u nizu: višak svake grupe se izbaci, a na njegovo mesto dođe broj.
//! Vreme O(n²), dodatna memorija O(1).

pub fn compress(chars: &mut Vec<char>) -> i32 {
    let mut start = 0;
    while start < chars.len() {
        let letter = chars[start];
        let same = chars[start..].iter().take_while(|c| **c == letter);
        let run = same.count();
        // Znak ostaje gde jeste, a dira se samo ono iza njega.
        start += 1;
        if run > 1 {
            let digits = run.to_string();
            // Ostalih run - 1 znakova menjaju cifre. Ceo rep niza se pri
            // tom pomera ulevo, i to za svaku grupu iznova.
            chars.splice(start..start + run - 1, digits.chars());
            start += digits.len();
        }
    }
    chars.len() as i32
}
