//! Gruba sila: uporedi svaka dva mesta u obe reči.
//! Vreme O(n²), dodatna memorija O(1).

pub fn is_isomorphic(s: String, t: String) -> bool {
    // Ulaz je ASCII, pa je svaki znak jedan bajt.
    let (s, t) = (s.as_bytes(), t.as_bytes());

    for j in 0..s.len() {
        for i in 0..j {
            // Ista slova u s moraju da budu ista i u t, a različita
            // različita. Jedno poređenje hvata oba smera.
            if (s[i] == s[j]) != (t[i] == t[j]) {
                return false;
            }
        }
    }
    true
}
