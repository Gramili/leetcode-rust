//! Rekurzija sa pamćenjem: odgovor za svaki ostatak se računa jednom.
//! Vreme O(n · m · L), memorija O(n); m je broj reči, L najduža reč.

pub fn word_break(s: String, word_dict: Vec<String>) -> bool {
    /// Za svako mesto: None dok se ne izračuna, a posle odgovor.
    type Memo = [Option<bool>];

    /// Može li tekst od mesta `at` do kraja da se rastavi na reči?
    fn fits(s: &str, at: usize, dict: &[String], known: &mut Memo) -> bool {
        // Prazan ostatak je uvek rastavljen.
        if at == s.len() {
            return true;
        }
        // Ostatak zavisi samo od mesta, pa se jednom nađen odgovor čita.
        if let Some(answer) = known[at] {
            return answer;
        }
        let rest = &s[at..];
        let answer = dict.iter().any(|word| {
            let after = at + word.len();
            rest.starts_with(word.as_str()) && fits(s, after, dict, known)
        });
        // I „ne može“ se zapisuje: baš to štedi ponovljen posao.
        known[at] = Some(answer);
        answer
    }

    let mut known = vec![None; s.len()];
    fits(&s, 0, &word_dict, &mut known)
}
