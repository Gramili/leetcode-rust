//! Gruba sila: za svaki par reči uporedi svako slovo sa svakim.

/// Par vredi samo kad nijedno slovo prve reči ne postoji u drugoj.
pub fn max_product(words: Vec<String>) -> i32 {
    let mut best = 0;
    for (i, a) in words.iter().enumerate() {
        // samo reči posle a: par (b, a) je isti kao (a, b)
        for b in &words[i + 1..] {
            let common = a.bytes().any(|x| b.bytes().any(|y| x == y));
            if !common {
                best = best.max(a.len() * b.len());
            }
        }
    }
    best as i32
}
