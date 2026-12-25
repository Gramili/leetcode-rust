//! Prvi višak: čim jedna zatvorena zagrada nema par, briše se jedna od
//! dotadašnjih. Zatim isto unazad. Vreme O(n² · K), dodatna memorija O(n²).

pub fn remove_invalid_parentheses(s: String) -> Vec<String> {
    /// Sve pre `scan` je već u redu, a pre `last` se više ne briše.
    /// U drugom čitanju je tekst obrnut, pa `open` i `close` menjaju uloge.
    fn fix(
        text: &[u8],
        scan: usize,
        last: usize,
        (open, close): (u8, u8),
        found: &mut Vec<String>,
    ) {
        let mut balance = 0;
        for i in scan..text.len() {
            if text[i] == open {
                balance += 1;
            } else if text[i] == close {
                balance -= 1;
            }
            if balance >= 0 {
                continue;
            }
            // Višak do mesta i: jedna od zatvorenih do tu mora da ode.
            for j in last..=i {
                // Iz niza istih briše se prva; ostale daju isti tekst.
                if text[j] == close && (j == last || text[j - 1] != close) {
                    let shorter = [&text[..j], &text[j + 1..]].concat();
                    // Znak iza mesta i se pomerio za jedno ulevo.
                    fix(&shorter, i, j, (open, close), found);
                }
            }
            return;
        }
        // Do kraja nema viška u ovom smeru.
        let turned: Vec<u8> = text.iter().rev().copied().collect();
        if open == b'(' {
            fix(&turned, 0, 0, (close, open), found);
        } else {
            // Obrnut dvaput: opet je u početnom redosledu.
            found.push(turned.into_iter().map(char::from).collect());
        }
    }

    let mut found = Vec::new();
    fix(s.as_bytes(), 0, 0, (b'(', b')'), &mut found);
    found
}
