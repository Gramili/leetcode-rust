//! Vraćanje unazad: probaj svaku reč na početku ostatka, pa nastavi.
//! Vreme O(n · 2ⁿ) i kad rečenica nema, memorija O(n) bez odgovora.

use std::collections::HashSet;

pub fn word_break(s: String, word_dict: Vec<String>) -> Vec<String> {
    /// Ide od mesta `at` do kraja; `path` su reči izabrane do sada.
    fn walk<'a>(
        s: &'a str,
        at: usize,
        words: &HashSet<&str>,
        longest: usize,
        path: &mut Vec<&'a str>,
        out: &mut Vec<String>,
    ) {
        // Stiglo se do kraja: izabrane reči su jedna rečenica.
        if at == s.len() {
            out.push(path.join(" "));
            return;
        }
        // Reč duža od najduže u rečniku sigurno nije u njemu.
        for end in at + 1..=s.len().min(at + longest) {
            let word = &s[at..end];
            if words.contains(word) {
                path.push(word);
                walk(s, end, words, longest, path, out);
                // Vrati se i probaj dužu reč sa istog mesta.
                path.pop();
            }
        }
    }

    let longest = word_dict.iter().map(String::len).max().unwrap_or(0);
    let words: HashSet<_> = word_dict.iter().map(String::as_str).collect();
    let mut out = Vec::new();
    walk(&s, 0, &words, longest, &mut Vec::new(), &mut out);
    out
}
