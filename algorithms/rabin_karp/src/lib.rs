//! Sva mesta na kojima se u tekstu javlja bilo koja od zadatih reči iste
//! dužine: reč po reč, heš tabela prozora, kotrljajući zbir i Rabin-Karp.
//! Odgovor su parovi (mesto u bajtovima, redni broj reči), po mestu.

pub mod letter_sum;
pub mod rabin_karp;
pub mod window_map;
pub mod word_by_word;

pub type Finder = fn(&str, &[&str]) -> Vec<(usize, usize)>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Finder); 4] = [
    ("word_by_word", word_by_word::find_any),
    ("window_map", window_map::find_any),
    ("letter_sum", letter_sum::find_any),
    ("rabin_karp", rabin_karp::find_any),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;

    /// Referenca: definicija, preko `starts_with`.
    fn by_definition(text: &str, words: &[&str]) -> Vec<(usize, usize)> {
        let mut found = Vec::new();
        for start in 0..text.len() {
            for (w, word) in words.iter().enumerate() {
                if !word.is_empty() && text.as_bytes()[start..].starts_with(word.as_bytes()) {
                    found.push((start, w));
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

    /// Heš iz slike i iz tabele u tekstu: mali modul, zadata osnova.
    fn hash(text: &[u8], base: u64, modulus: u64) -> u64 {
        text.iter()
            .fold(0, |h, &b| (h * base + u64::from(b)) % modulus)
    }

    #[test]
    fn page_example() {
        let (text, words) = ("skrakosokar", ["rak", "sok"]);
        check(text, &words);
        assert_eq!(rabin_karp::find_any(text, &words), [(2, 0), (6, 1)]);
        // Zbir se slaže na još tri mesta, a slova ne.
        let sum = |s: &str| s.bytes().map(u32::from).sum::<u32>();
        assert_eq!([sum("kra"), sum("kar")], [sum("rak"); 2]);
        assert_eq!(sum("kos"), sum("sok"));
    }

    #[test]
    fn edges() {
        check("", &[]);
        check("abc", &[]);
        check("", &["a"]);
        check("abc", &["", ""]);
        check("abc", &["abcd"]); // reč duža od teksta
        check("abc", &["abc"]);
        check("aaaaaa", &["aa", "aa"]); // ista reč dvaput, i preklapanja
        check("abcabc", &["a", "c"]); // reči od jednog slova
        check("šamažaba", &["žab", "maž"]);
        // Najveći bajtovi: ispravan UTF-8 najviše do F4.
        check(&"\u{10FFFF}".repeat(9), &["\u{10FFFF}", "\u{10FFFE}"]);
    }

    #[test]
    fn different_lengths_are_rejected() {
        for (name, find) in SOLUTIONS {
            let run = std::panic::catch_unwind(|| find("abc", &["a", "bc"]));
            assert!(run.is_err(), "{name}");
        }
    }

    #[test]
    fn random_inputs() {
        let mut below = random(0x9E37_79B9_7F4A_7C15);
        for round in 0..2000 {
            let letters = 1 + round % 4;
            let make = |n: usize, below: &mut dyn FnMut(usize) -> usize| -> String {
                (0..n)
                    .map(|_| ['a', 'b', 'c', 'd'][below(letters)])
                    .collect()
            };
            let n = 1 + below(300);
            let text = make(n, &mut below);
            let m = 1 + below(12);
            let words: Vec<String> = (0..1 + below(20))
                .map(|_| {
                    if n > m && below(2) == 0 {
                        let from = below(n - m);
                        text[from..from + m].to_string()
                    } else {
                        make(m, &mut below)
                    }
                })
                .collect();
            let words: Vec<&str> = words.iter().map(String::as_str).collect();
            check(&text, &words);
        }
    }

    /// Dugačke reči i dugačak tekst: heš mnogo puta pređe modul.
    #[test]
    fn long_words() {
        let mut below = random(11);
        let text: String = (0..20_000).map(|_| ['x', 'y'][below(2)]).collect();
        let words: Vec<&str> = (0..50).map(|k| &text[k * 300..k * 300 + 4_000]).collect();
        check(&text, &words);
    }

    /// Zbir na anagramima propusti svaki prozor na proveru slova.
    #[test]
    fn sum_is_fooled_by_order() {
        let block = "abcdefgh";
        let text = block.repeat(10);
        let sum = |s: &[u8]| s.iter().map(|&b| u32::from(b)).sum::<u32>();
        let target = sum(block.as_bytes());
        assert!(text.as_bytes().windows(8).all(|w| sum(w) == target));
        check(&text, &["hgfedcba", "cdefghab"]);
    }

    /// Prelivanje u u64 umesto prostog modula: isti par reči od 1.024 slova
    /// daje isti heš za svaku neparnu osnovu. Za 512 slova to još ne važi.
    #[test]
    fn overflow_has_a_universal_collision() {
        let thue_morse = |n: u32| -> (Vec<u8>, Vec<u8>) {
            (0..n)
                .map(|i| match i.count_ones() % 2 {
                    0 => (b'a', b'b'),
                    _ => (b'b', b'a'),
                })
                .unzip()
        };
        let hash = |s: &[u8], base: u64| {
            s.iter()
                .fold(0u64, |h, &b| h.wrapping_mul(base).wrapping_add(b.into()))
        };
        let (a, b) = thue_morse(1024);
        assert_ne!(a, b);
        let mut below = random(3);
        for _ in 0..1000 {
            let odd = below(usize::MAX) as u64 | 1;
            assert_eq!(hash(&a, odd), hash(&b, odd));
        }
        // Deljivost razlike sa dva, za osnovu 3, posle svakog udvostručavanja.
        let twos = (0..10).map(|k| {
            let (a, b) = thue_morse(1 << k);
            hash(&a, 3).wrapping_sub(hash(&b, 3)).trailing_zeros()
        });
        assert!(twos.eq([0, 1, 4, 8, 13, 19, 26, 34, 43, 53]));
        let (short_a, short_b) = thue_morse(512);
        assert_ne!(hash(&short_a, 3), hash(&short_b, 3));
        // Parna osnova je još gora: posle 64 slova početak ispadne iz broja.
        let (mut c, mut d) = (vec![b'x'], vec![b'y']);
        c.extend([b'a'; 64]);
        d.extend([b'a'; 64]);
        assert_eq!(hash(&c, 256), hash(&d, 256));
        // Prost modul i nasumična osnova ih razlikuju.
        let text = String::from_utf8(a).unwrap();
        let word = String::from_utf8(b).unwrap();
        assert_eq!(rabin_karp::find_any(&text, &[&word]), []);
    }

    /// Primer sudara sa stranice: modul 997 i osnova 31 za reči od tri slova.
    #[test]
    fn small_modulus_collides() {
        let mut seen = std::collections::HashMap::new();
        let mut pairs = 0;
        for a in b'a'..=b'z' {
            for b in b'a'..=b'z' {
                for c in b'a'..=b'z' {
                    let word = [a, b, c];
                    pairs += usize::from(seen.insert(hash(&word, 31, 997), word).is_some());
                }
            }
        }
        // 26 na treći reči, a različitih brojeva je najviše 997.
        assert_eq!(pairs, 26 * 26 * 26 - 997);
    }

    /// Najduži ponovljen deo iz „Dublje“: polovljenje dužine i skup heševa.
    fn longest_repeat(text: &str) -> &str {
        let repeat_of = |m: usize| -> Option<&str> {
            let mut seen = HashSet::new();
            let at = text.as_bytes().windows(m).position(|w| !seen.insert(w))?;
            Some(&text[at..at + m])
        };
        // Deo dužine `low` se ponavlja, a deo dužine `high` ne.
        let (mut low, mut high) = (0, text.len());
        while high - low > 1 {
            let middle = (low + high) / 2;
            if repeat_of(middle).is_some() {
                low = middle;
            } else {
                high = middle;
            }
        }
        if low == 0 {
            ""
        } else {
            repeat_of(low).unwrap()
        }
    }

    #[test]
    fn longest_repeat_by_halving() {
        assert_eq!(longest_repeat("prenaprenosprenaprava"), "prenapr");
        let mut below = random(5);
        for _ in 0..300 {
            let n = 1 + below(40);
            let text: String = (0..n).map(|_| ['a', 'b'][below(2)]).collect();
            let longest = (1..n)
                .rev()
                .find(|&m| (0..n - m).any(|i| text[i + 1..].contains(&text[i..i + m])));
            assert_eq!(longest_repeat(&text).len(), longest.unwrap_or(0));
        }
    }
}
