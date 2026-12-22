//! Tabela odozdo nagore, u jednom redu: prvo najkraći ostatak teksta.
//! Vreme O(m · n), dodatna memorija O(n). Ovo je izabrano rešenje.

pub fn is_match(s: String, p: String) -> bool {
    let (s, p) = (s.as_bytes(), p.as_bytes());
    let (m, n) = (s.len(), p.len());

    // row[j]: da li obrazac od mesta j opisuje ceo tekst od mesta i?
    // Isti red se prepisuje za svako i, od kraja teksta ka početku.
    let mut row = vec![false; n + 1];

    for i in (0..=m).rev() {
        // Stara vrednost sa mesta j + 1, dakle odgovor za (i + 1, j + 1).
        // Sačuvana je posebno, jer je u redu već prepisana.
        let mut diagonal = row[n];

        // Prazan obrazac opisuje samo prazan tekst.
        row[n] = i == m;

        for j in (0..n).rev() {
            let old = row[j]; // odgovor za (i + 1, j), pre prepisivanja
            let fits = i < m && (p[j] == s[i] || p[j] == b'.');

            row[j] = if p.get(j + 1) == Some(&b'*') {
                // Nula ponavljanja: isti tekst, obrazac iza zvezdice.
                // Bar jedno: kraći tekst, isti obrazac.
                row[j + 2] || (fits && old)
            } else {
                // Jedan znak troši jedno slovo: oba ostatka su kraća.
                fits && diagonal
            };
            diagonal = old;
        }
        // Na mestu same zvezdice upisano je nešto nevažno: tu nijedan deo
        // obrasca ne počinje, pa se ta vrednost nigde ne čita.
    }

    // Ostalo je i = 0: ceo tekst i ceo obrazac.
    row[0]
}
