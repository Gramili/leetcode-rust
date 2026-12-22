//! Cela tabela odozdo nagore: svako polje čita već izračunata polja.
//! Vreme O(m · n), dodatna memorija O(m · n).

pub fn is_match(s: String, p: String) -> bool {
    let (s, p) = (s.as_bytes(), p.as_bytes());
    let (m, n) = (s.len(), p.len());

    // table[i][j]: da li obrazac od mesta j opisuje ceo tekst od mesta i?
    // Red i kolona više su za prazan ostatak teksta i obrasca.
    let mut table = vec![vec![false; n + 1]; m + 1];

    // Prazan obrazac opisuje prazan tekst, a nijedan drugi.
    table[m][n] = true;

    // Od kraja ka početku, jer odgovor zavisi od kraćih ostataka.
    for i in (0..=m).rev() {
        for j in (0..n).rev() {
            let fits = i < m && (p[j] == s[i] || p[j] == b'.');

            table[i][j] = if p.get(j + 1) == Some(&b'*') {
                // Nula ponavljanja, ili uzmi slovo i ostani na istom delu.
                table[i][j + 2] || (fits && table[i + 1][j])
            } else {
                // Običan znak troši jedno slovo i jedan znak obrasca.
                fits && table[i + 1][j + 1]
            };
        }
    }

    // Ceo tekst i ceo obrazac.
    table[0][0]
}
