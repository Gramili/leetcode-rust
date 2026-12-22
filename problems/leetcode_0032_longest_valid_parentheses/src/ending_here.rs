//! Za svako mesto: koliko je dug najduži ispravan deo koji se tu završava?
//! Vreme O(n), dodatna memorija O(n).

pub fn longest_valid_parentheses(s: String) -> i32 {
    let text = s.as_bytes();
    // Otvorena zagrada ne može da bude poslednja, pa kod nje ostaje nula.
    let mut ending = vec![0; text.len()];

    for i in 1..text.len() {
        if text[i] == b'(' {
            continue;
        }

        // Ispred je ispravan deo dužine inside. Par može da bude samo
        // zagrada neposredno pre njega, ako takvo mesto uopšte postoji.
        let inside = ending[i - 1];
        let Some(open) = (i - 1).checked_sub(inside) else {
            continue;
        };

        if text[open] == b'(' {
            // Novi par se nadovezuje na ispravan deo koji je stajao levo.
            let before = if open > 0 { ending[open - 1] } else { 0 };
            ending[i] = before + inside + 2;
        }
    }

    ending.into_iter().max().unwrap_or(0) as i32
}
