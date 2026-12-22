//! Gruba sila: kod svake razlike probaj zamenu, brisanje i dodavanje.
//! Vreme O(3ᵐ⁺ⁿ), memorija O(m + n).

pub fn min_distance(word1: String, word2: String) -> i32 {
    /// Najmanje izmena da tekst `a` postane tekst `b`.
    fn edits(a: &[u8], b: &[u8]) -> i32 {
        match (a, b) {
            // Prva slova su ista: ostaju gde jesu, i ništa se ne plaća.
            ([x, a @ ..], [y, b @ ..]) if x == y => edits(a, b),
            // Različita su, pa jedna izmena mora da se plati. Koja je
            // najbolja, zna se tek kad se probaju sve tri.
            ([_, rest_a @ ..], [_, rest_b @ ..]) => {
                let replace = edits(rest_a, rest_b);
                let delete = edits(rest_a, b);
                let insert = edits(a, rest_b);
                1 + replace.min(delete).min(insert)
            }
            // Jedan tekst je potrošen. Ostatak drugog se briše ili
            // dodaje, slovo po slovo.
            _ => (a.len() + b.len()) as i32,
        }
    }

    edits(word1.as_bytes(), word2.as_bytes())
}
