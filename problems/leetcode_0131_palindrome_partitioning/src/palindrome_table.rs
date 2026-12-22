//! Tabela palindroma pa vraćanje unazad: prvo se za svaki deo [i, j]
//! jednom izračuna da li je palindrom, a pretraga onda samo čita tabelu.
//! Vreme O(n · 2ⁿ), dodatna memorija O(n²) pored rezultata.

pub fn partition(s: String) -> Vec<Vec<String>> {
    // Deli tekst od mesta `start`. `pal[start * n + end]` kaže da li je
    // deo od `start` do `end`, oba uključena, palindrom.
    fn split<'a>(
        s: &'a str,
        pal: &[bool],
        start: usize,
        path: &mut Vec<&'a str>,
        out: &mut Vec<Vec<String>>,
    ) {
        let n = s.len();
        if start == n {
            out.push(path.iter().map(|part| part.to_string()).collect());
            return;
        }
        for end in start..n {
            if pal[start * n + end] {
                path.push(&s[start..=end]);
                split(s, pal, end + 1, path, out);
                path.pop();
            }
        }
    }

    let bytes = s.as_bytes();
    let n = bytes.len();
    // Jedna ravna tabela n · n umesto n posebnih redova.
    let mut pal = vec![false; n * n];
    // Odozdo, da bi unutrašnji deo [i + 1, j - 1] već bio poznat.
    for i in (0..n).rev() {
        for j in i..n {
            // Krajevi jednaki, a unutra palindrom ili najviše jedno slovo.
            let inside = j - i < 2 || pal[(i + 1) * n + j - 1];
            pal[i * n + j] = bytes[i] == bytes[j] && inside;
        }
    }

    let mut out = Vec::new();
    split(&s, &pal, 0, &mut Vec::with_capacity(n), &mut out);
    out
}
