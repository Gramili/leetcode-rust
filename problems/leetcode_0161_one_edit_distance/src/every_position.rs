//! Gruba sila: za svako mesto proveri da li izmena baš tu daje drugi tekst.

/// Probaj da izmena bude na mestu 0, pa 1, pa 2... i za svako mesto
/// uporedi sve ostale znakove iz početka.
pub fn is_one_edit_distance(s: String, t: String) -> bool {
    let (s, t) = (s.as_bytes(), t.as_bytes());
    // duži ide prvi, pa umetanje i brisanje postaju isti slučaj
    let (long, short) = if s.len() >= t.len() { (s, t) } else { (t, s) };
    match long.len() - short.len() {
        // iste dužine: zamena na mestu i, a svi ostali parovi jednaki
        0 => (0..long.len()).any(|i| {
            // isti znakovi: zamena na ovom mestu ne bi ništa promenila
            if long[i] == short[i] {
                return false;
            }
            let mut pairs = long.iter().zip(short).enumerate();
            pairs.all(|(k, (a, b))| k == i || a == b)
        }),
        // duži za jedan: bez znaka i mora da bude jednak kraćem
        1 => (0..long.len()).any(|i| {
            let without = long[..i].iter().chain(&long[i + 1..]);
            without.eq(short)
        }),
        // dva ili više znakova razlike u dužini: jedna izmena ne može
        _ => false,
    }
}
