//! Odsecanje: prvo se od kraja izračuna odakle se stiže do kraja, pa
//! vraćanje unazad ulazi samo tamo. Vreme O(n · (L + r)), memorija O(n).

use std::collections::HashSet;

pub fn word_break(s: String, word_dict: Vec<String>) -> Vec<String> {
    /// Ide od mesta `at`; `line` je rečenica do sada, sa razmakom.
    fn walk(
        at: usize,
        longest: usize,
        s: &str,
        words: &HashSet<&str>,
        finish: &[bool],
        line: &mut String,
        out: &mut Vec<String>,
    ) {
        // Reč duža od najduže u rečniku sigurno nije u njemu.
        for end in at + 1..=s.len().min(at + longest) {
            // Od mesta end se ne stiže do kraja: tu se ne ulazi.
            if !finish[end] || !words.contains(&s[at..end]) {
                continue;
            }
            let mark = line.len();
            line.push_str(&s[at..end]);
            if end == s.len() {
                out.push(line.clone());
            } else {
                line.push(' ');
                walk(end, longest, s, words, finish, line, out);
            }
            // Vrati rečenicu na stanje pre ove reči.
            line.truncate(mark);
        }
    }

    let longest = word_dict.iter().map(String::len).max().unwrap_or(0);
    let words: HashSet<_> = word_dict.iter().map(String::as_str).collect();
    let n = s.len();
    // finish[i]: tekst od mesta i do kraja može da se rastavi na reči.
    let mut finish = vec![false; n + 1];
    finish[n] = true;
    for at in (0..n).rev() {
        let last = n.min(at + longest);
        let fits = |end: usize| finish[end] && words.contains(&s[at..end]);
        finish[at] = (at + 1..=last).any(fits);
    }
    let mut out = Vec::new();
    if finish[0] {
        let mut line = String::with_capacity(2 * n);
        walk(0, longest, &s, &words, &finish, &mut line, &mut out);
    }
    out
}
