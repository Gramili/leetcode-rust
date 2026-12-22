//! Tabela u jednom redu: koji počeci obrasca opisuju pročitani tekst?
//! Vreme O(m · n), dodatna memorija O(n).

pub fn is_match(s: String, p: String) -> bool {
    let p = p.as_bytes();
    let n = p.len();

    // row[j]: prvih j znakova obrasca opisuje sve što je pročitano.
    // Pre prvog slova to važi za prazan obrazac i za same zvezdice.
    let mut row = vec![false; n + 1];
    row[0] = true;
    for j in 0..n {
        row[j + 1] = row[j] && p[j] == b'*';
    }

    for c in s.bytes() {
        // Stara vrednost levog suseda; nova je već upisana preko nje.
        let mut diagonal = row[0];
        row[0] = false;
        for j in 0..n {
            let old = row[j + 1];
            row[j + 1] = if p[j] == b'*' {
                // Zvezdica ne uzima ništa, ili uzima i ovo slovo.
                row[j] || old
            } else {
                // Slovo mora da odgovara, a sve pre njega da važi.
                diagonal && (p[j] == b'?' || p[j] == c)
            };
            diagonal = old;
        }
    }

    row[n]
}
