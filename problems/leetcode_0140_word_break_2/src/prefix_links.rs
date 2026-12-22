//! DP nad prefiksima sa vezama: za svaki kraj reči pamte se svi
//! početci iz kojih se do njega stiže, pa se rečenice čitaju od kraja.
//! Vreme O(n · (L + r)), memorija O(n · L) za veze.

use std::collections::HashSet;

pub fn word_break(s: String, word_dict: Vec<String>) -> Vec<String> {
    /// Ide od kraja `end` ka početku; `path` su reči, poslednja prva.
    fn read<'a>(
        s: &'a str,
        end: usize,
        starts: &[Vec<usize>],
        path: &mut Vec<&'a str>,
        out: &mut Vec<String>,
    ) {
        if end == 0 {
            // Reči su skupljene od poslednje ka prvoj.
            let words: Vec<&str> = path.iter().rev().copied().collect();
            out.push(words.join(" "));
            return;
        }
        for &start in &starts[end] {
            path.push(&s[start..end]);
            read(s, start, starts, path, out);
            path.pop();
        }
    }

    let longest = word_dict.iter().map(String::len).max().unwrap_or(0);
    let words: HashSet<_> = word_dict.iter().map(String::as_str).collect();
    let n = s.len();
    // starts[end]: odakle počinje poslednja reč prefiksa dužine end.
    // Upisuju se samo početci do kojih se stiže, pa nijedna veza nije
    // slepa ulica.
    let mut starts: Vec<Vec<usize>> = vec![Vec::new(); n + 1];
    for end in 1..=n {
        // Reč duža od najduže u rečniku sigurno nije u njemu.
        for start in end.saturating_sub(longest)..end {
            let reached = start == 0 || !starts[start].is_empty();
            if reached && words.contains(&s[start..end]) {
                starts[end].push(start);
            }
        }
    }
    let mut out = Vec::new();
    if !starts[n].is_empty() {
        read(&s, n, &starts, &mut Vec::new(), &mut out);
    }
    out
}
