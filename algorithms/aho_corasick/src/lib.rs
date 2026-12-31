//! Sva mesta na kojima se u tekstu javlja bilo koja od zadatih reči, i kad
//! je jedna unutar druge: reč po reč, stablo od svakog mesta, Aho-Corasick
//! i isti automat sa potpunom tabelom. Odgovor su parovi (početak u
//! bajtovima, redni broj reči), redom po kraju, a na istom kraju prvo duži.

pub mod aho_corasick;
pub mod full_table;
pub mod trie_scan;
pub mod word_by_word;

pub type Finder = fn(&str, &[&str]) -> Vec<(usize, usize)>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Finder); 4] = [
    ("word_by_word", word_by_word::find_all),
    ("trie_scan", trie_scan::find_all),
    ("aho_corasick", aho_corasick::find_all),
    ("full_table", full_table::find_all),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Referenca: definicija, uređena po dogovoru.
    fn by_definition(text: &str, words: &[&str]) -> Vec<(usize, usize)> {
        let mut found = Vec::new();
        for end in 1..=text.len() {
            for start in 0..end {
                for (w, word) in words.iter().enumerate() {
                    if &text.as_bytes()[start..end] == word.as_bytes() {
                        found.push((start, w));
                    }
                }
            }
        }
        found
    }

    fn check(text: &str, words: &[&str]) {
        let expected = by_definition(text, words);
        for (name, find) in SOLUTIONS {
            assert_eq!(find(text, words), expected, "{name}: {text:?} {words:?}");
        }
    }

    fn random(mut seed: u64) -> impl FnMut(usize) -> usize {
        move |n| {
            seed ^= seed << 13;
            seed ^= seed >> 7;
            seed ^= seed << 17;
            (seed % n as u64) as usize
        }
    }

    #[test]
    fn page_example() {
        let (text, words) = ("kokosat", ["kosa", "osa", "os", "sat"]);
        check(text, &words);
        assert_eq!(
            aho_corasick::find_all(text, &words),
            [(3, 2), (2, 0), (3, 1), (4, 3)]
        );
    }

    #[test]
    fn edges() {
        check("", &[]);
        check("abc", &[]);
        check("", &["a"]);
        check("abc", &[""]);
        check("abc", &["", "b", ""]);
        check("abc", &["abcd"]); // reč duža od teksta
        check("abc", &["b", "b"]); // ista reč dvaput
        check("aaaaaa", &["a", "aa", "aaa", "aaaa"]); // pogoci svuda
        check("šamažaba", &["žaba", "a", "maž", "ž"]);
        check(&"\u{10FFFF}".repeat(4), &["\u{10FFFF}"]);
        // Slovo kog nema ni u jednoj reči prekida sve.
        check("ko?kosa", &["kosa", "ko", "k"]);
    }

    /// Svi tekstovi do 7 slova i svi parovi reči do 3 slova od a i b.
    #[test]
    fn all_short_inputs() {
        let all = |longest: u32| -> Vec<String> {
            (0..=longest)
                .flat_map(|n| {
                    (0..1u32 << n).map(move |bits| {
                        (0..n)
                            .map(|k| if bits >> k & 1 == 1 { 'b' } else { 'a' })
                            .collect()
                    })
                })
                .collect()
        };
        let (texts, words) = (all(7), all(3));
        for text in &texts {
            for a in &words {
                for b in &words {
                    check(text, &[a, b]);
                }
            }
        }
    }

    #[test]
    fn random_inputs() {
        let mut below = random(0x9E37_79B9_7F4A_7C15);
        for round in 0..2000 {
            let letters = 1 + round % 4;
            let mut make = |n: usize| -> String {
                (0..n)
                    .map(|_| ['a', 'b', 'c', 'd'][below(letters)])
                    .collect()
            };
            let text = make(1 + round % 60);
            let words: Vec<String> = (0..round % 12)
                .map(|k| make(1 + (round / 7 + k * 5) % 9))
                .collect();
            let words: Vec<&str> = words.iter().map(String::as_str).collect();
            check(&text, &words);
        }
    }

    /// Hiljade reči, sva rešenja međusobno.
    #[test]
    fn many_words() {
        let mut below = random(3);
        let text: String = (0..5_000).map(|_| ['A', 'C', 'G', 'T'][below(4)]).collect();
        let words: Vec<&str> = (0..3_000)
            .map(|_| {
                let from = below(text.len() - 20);
                &text[from..from + 1 + below(20)]
            })
            .collect();
        let expected = word_by_word::find_all(&text, &words);
        for (name, find) in SOLUTIONS {
            assert_eq!(find(&text, &words), expected, "{name}");
        }
    }

    /// Pogrešna verzija iz teksta: gleda samo da li je čvor kraj reči, a ne
    /// i da li se u njemu završava neka kraća. Reči se zadaju kao početak
    /// automata, pa je ovo ista pretraga bez petlje po `output`.
    #[test]
    fn without_output_links_words_are_missed() {
        // U „kosat“ se „os“ završava u čvoru „kos“, koji nije cela reč.
        let words = ["kosa", "osa", "os", "sat"];
        let longest_only = |text: &str| -> Vec<(usize, usize)> {
            let mut found = Vec::new();
            for end in 1..=text.len() {
                // Čvor je najduži kraj pročitanog koji je početak neke reči.
                let node = (0..end)
                    .map(|start| &text[start..end])
                    .find(|part| words.iter().any(|w| w.starts_with(part)));
                let whole = words.iter().position(|w| Some(*w) == node);
                found.extend(whole.map(|w| (end - words[w].len(), w)));
            }
            found
        };
        assert_eq!(longest_only("kokosat"), [(2, 0), (4, 3)]);
    }

    /// Brojevi sa slike u „Dublje“: tekstovi od a i b bez „aa“ i „bbb“.
    #[test]
    fn texts_without_forbidden_words() {
        let count = |n: u32| {
            (0..1u32 << n)
                .filter(|bits| {
                    let text: String = (0..n)
                        .map(|k| if bits >> k & 1 == 1 { 'b' } else { 'a' })
                        .collect();
                    aho_corasick::find_all(&text, &["aa", "bbb"]).is_empty()
                })
                .count()
        };
        assert!((0..=7).map(count).eq([1, 2, 3, 4, 5, 7, 9, 12]));
    }
}
