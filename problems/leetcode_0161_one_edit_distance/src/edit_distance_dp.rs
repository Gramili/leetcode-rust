//! Puno rastojanje izmene (Levenštajn) jednim redom tabele, pa pitanje = 1.

/// Računa najmanji broj izmena od `s` do `t` i proverava da li je tačno 1.
pub fn is_one_edit_distance(s: String, t: String) -> bool {
    let (s, t) = (s.as_bytes(), t.as_bytes());
    // prev[j]: koliko izmena treba od prethodnog prefiksa s do t[..j]
    let mut prev: Vec<usize> = (0..=t.len()).collect();
    let mut cur = vec![0; t.len() + 1];
    for (i, &a) in s.iter().enumerate() {
        // do praznog t se stiže brisanjem svih i + 1 znakova
        cur[0] = i + 1;
        for (j, &b) in t.iter().enumerate() {
            // tri poslednja koraka: zamena (ili ništa), brisanje, umetanje
            let replace = prev[j] + usize::from(a != b);
            let delete = prev[j + 1] + 1;
            let insert = cur[j] + 1;
            cur[j + 1] = replace.min(delete).min(insert);
        }
        // novi red postaje prethodni, a stari se ponovo koristi
        std::mem::swap(&mut prev, &mut cur);
    }
    prev[t.len()] == 1
}
