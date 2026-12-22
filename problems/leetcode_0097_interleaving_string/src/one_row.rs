//! Tabela dostižnih polja, od koje se čuva samo jedan red.
//! Vreme O(m · n), memorija O(n).

pub fn is_interleave(s1: String, s2: String, s3: String) -> bool {
    if s1.len() + s2.len() != s3.len() {
        return false;
    }
    let (a, b, c) = (s1.as_bytes(), s2.as_bytes(), s3.as_bytes());

    // row[j]: može li početak treće reči da se složi od dosad uzetih
    // slova prve i prvih j slova druge. Ni od čega se slaže prazna reč.
    let mut row = vec![false; b.len() + 1];
    row[0] = true;

    // Prvi red: samo slova druge reči, dok se redom poklapaju.
    for j in 0..b.len() {
        row[j + 1] = row[j] && b[j] == c[j];
    }

    for i in 0..a.len() {
        // Prva kolona: samo slova prve reči.
        row[0] = row[0] && a[i] == c[i];
        for j in 0..b.len() {
            // Slovo treće reči koje se uzima pri ulasku u ovo polje.
            let next = c[i + j + 1];
            // Odozgo se dolazi slovom prve reči. row[j + 1] je još uvek
            // vrednost iz prethodnog reda.
            let down = row[j + 1] & (a[i] == next);
            // Sleva se dolazi slovom druge reči; row[j] je već nova.
            let right = row[j] & (b[j] == next);
            row[j + 1] = down | right;
        }
    }

    row[b.len()]
}
