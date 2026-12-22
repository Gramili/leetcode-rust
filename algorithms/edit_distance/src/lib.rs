//! Najmanji broj izmena između dva teksta, i same izmene: cela tabela,
//! Hiršbergov postupak i traka oko dijagonale.

pub mod band;
pub mod full_table;
pub mod hirschberg;

/// Stubac poravnanja; isti tip imaju sva rešenja.
pub type Column = (Option<char>, Option<char>);
pub type Solver = fn(&str, &str) -> Vec<Column>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("full_table", full_table::edit_script),
    ("hirschberg", hirschberg::edit_script),
    ("band", band::edit_script),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;

    /// Primeni spisak na prvu reč. Svako slovo koje spisak troši mora baš
    /// tu da stoji.
    fn apply(a: &str, script: &[Column]) -> String {
        let mut rest = a.chars();
        let mut out = String::new();
        for &(old, new) in script {
            assert!(old.is_some() || new.is_some(), "prazan stubac");
            if let Some(x) = old {
                assert_eq!(rest.next(), Some(x));
            }
            out.extend(new);
        }
        assert_eq!(rest.next(), None, "spisak nije potrošio celu reč");
        out
    }

    fn price(script: &[Column]) -> usize {
        script.iter().filter(|(x, y)| x != y).count()
    }

    /// Nezavisna provera, bez tabele: talasi po parovima (i, j).
    fn distance<T: PartialEq>(a: &[T], b: &[T]) -> usize {
        let mut seen = HashSet::new();
        let mut now = vec![(0, 0)];
        for e in 0.. {
            let mut next = Vec::new();
            while let Some((i, j)) = now.pop() {
                if !seen.insert((i, j)) {
                    continue;
                }
                if (i, j) == (a.len(), b.len()) {
                    return e;
                }
                if i < a.len() && j < b.len() {
                    let free = a[i] == b[j];
                    if free { &mut now } else { &mut next }.push((i + 1, j + 1));
                }
                if i < a.len() {
                    next.push((i + 1, j));
                }
                if j < b.len() {
                    next.push((i, j + 1));
                }
            }
            now = next;
        }
        unreachable!()
    }

    fn chars(s: &str) -> Vec<char> {
        s.chars().collect()
    }

    fn check(a: &str, b: &str) -> usize {
        let least = distance(&chars(a), &chars(b));
        for (name, solve) in SOLUTIONS {
            let script = solve(a, b);
            assert_eq!(apply(a, &script), b, "{name}: {a:?} -> {b:?}");
            assert_eq!(price(&script), least, "{name}: {a:?} -> {b:?}");
        }
        least
    }

    fn random(mut seed: u64) -> impl FnMut(usize) -> usize {
        move |limit| {
            seed ^= seed << 13;
            seed ^= seed >> 7;
            seed ^= seed << 17;
            (seed % limit as u64) as usize
        }
    }

    #[test]
    fn page_examples() {
        assert_eq!(check("mračan", "računar"), 4);
        assert_eq!(check("čaša", "casa"), 2);
        assert_eq!(check("ab", "ba"), 2);
        assert_eq!(check("pogrešno", "pogršeno"), 2);
        assert_eq!(check("zima", "leto"), 4);
        assert_eq!(check("sat", "sat"), 0);
    }

    #[test]
    fn edges() {
        assert_eq!(check("", ""), 0);
        assert_eq!(check("", "abc"), 3);
        assert_eq!(check("abc", ""), 3);
        assert_eq!(check("a", "bcad"), 3);
        assert_eq!(check("bcad", "a"), 3);
        assert_eq!(check("a", "b"), 1);
        assert_eq!(check("aaaa", "aa"), 2);
    }

    /// Svi parovi reči do 4 slova nad azbukom od 3 slova.
    #[test]
    fn all_short_words() {
        let mut words = vec![String::new()];
        for k in 0..40 {
            let word = words[k].clone();
            words.extend("abč".chars().map(|c| format!("{word}{c}")));
        }
        assert_eq!(words.len(), 121);
        for a in &words {
            for b in &words {
                check(a, b);
            }
        }
    }

    #[test]
    fn random_words() {
        let mut below = random(0x9E37_79B9_7F4A_7C15);
        for round in 0..1500 {
            let letters = chars(if round % 2 == 0 { "ab" } else { "abcčdšežf" });
            let mut word = || -> String {
                (0..below(40))
                    .map(|_| letters[below(letters.len())])
                    .collect()
            };
            let (a, b) = (word(), word());
            check(&a, &b);
            // Ista reč sa nekoliko grešaka: tada traka ostaje uska.
            let mut c = chars(&a);
            for _ in 0..below(4) {
                if !c.is_empty() {
                    let at = below(c.len());
                    match below(3) {
                        0 => c[at] = 'x',
                        1 => drop(c.remove(at)),
                        _ => c.insert(at, 'x'),
                    }
                }
            }
            check(&a, &c.iter().collect::<String>());
        }
    }

    /// Dugačke reči, različite i po dužini: cene tri rešenja se slažu.
    #[test]
    fn long_words() {
        let mut below = random(77);
        for (m, n) in [(700, 650), (900, 40), (30, 800)] {
            let mut word =
                |n| -> String { (0..n).map(|_| (b'a' + below(5) as u8) as char).collect() };
            let (a, b) = (word(m), word(n));
            let prices = SOLUTIONS.map(|(name, solve)| {
                let script = solve(&a, &b);
                assert_eq!(apply(&a, &script), b, "{name}");
                price(&script)
            });
            assert_eq!(prices, [prices[0]; 3]);
        }
    }

    /// Nad bajtovima je č u c dve izmene, a spisak bi presekao slovo.
    #[test]
    fn bytes_count_differently() {
        let (a, b) = ("čaša", "casa");
        assert_eq!(distance(&chars(a), &chars(b)), 2);
        assert_eq!(distance(a.as_bytes(), b.as_bytes()), 4);
        // č i ć dele prvi bajt, a jedna izmena po bajtovima bi bila pola slova.
        assert_eq!("č".as_bytes()[0], "ć".as_bytes()[0]);
    }

    /// Poređenje po mestima (kod razlike zameni i idi dalje).
    #[test]
    fn greedy_pays_more() {
        let (a, b) = (chars("mračan"), chars("računar"));
        let differ = a.iter().zip(&b).filter(|(x, y)| x != y).count();
        assert_eq!(differ + a.len().abs_diff(b.len()), 7);
    }
}
