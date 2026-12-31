//! Skup reči koji se zna unapred i ne menja: heš bez ijednog sudara, na tri
//! načina. `sorted` i `by_match` su tu samo za poređenje i merenje.

pub mod displace;
pub mod fks;
pub mod one_seed;

/// Uređen niz i binarna pretraga: isto se ne menja, a nema ni heša.
pub mod sorted {
    pub struct Map<'a>(Vec<(&'a str, u32)>);

    impl<'a> Map<'a> {
        pub fn new(pairs: &[(&'a str, u32)]) -> Self {
            let mut sorted = pairs.to_vec();
            sorted.sort_unstable();
            Self(sorted)
        }

        pub fn get(&self, word: &str) -> Option<u32> {
            let at = self.0.binary_search_by(|pair| pair.0.cmp(word)).ok()?;
            Some(self.0[at].1)
        }
    }
}

/// Stroge ključne reči Rusta, bez `_`.
pub const KEYWORDS: [&str; 38] = [
    "as", "async", "await", "break", "const", "continue", "crate", "dyn", "else", "enum", "extern",
    "false", "fn", "for", "if", "impl", "in", "let", "loop", "match", "mod", "move", "mut", "pub",
    "ref", "return", "self", "Self", "static", "struct", "super", "trait", "true", "type",
    "unsafe", "use", "where", "while",
];

/// Raspoređivanje po rečima prepušteno prevodiocu.
pub fn by_match(word: &str) -> Option<u32> {
    Some(match word {
        "as" => 0,
        "async" => 1,
        "await" => 2,
        "break" => 3,
        "const" => 4,
        "continue" => 5,
        "crate" => 6,
        "dyn" => 7,
        "else" => 8,
        "enum" => 9,
        "extern" => 10,
        "false" => 11,
        "fn" => 12,
        "for" => 13,
        "if" => 14,
        "impl" => 15,
        "in" => 16,
        "let" => 17,
        "loop" => 18,
        "match" => 19,
        "mod" => 20,
        "move" => 21,
        "mut" => 22,
        "pub" => 23,
        "ref" => 24,
        "return" => 25,
        "self" => 26,
        "Self" => 27,
        "static" => 28,
        "struct" => 29,
        "super" => 30,
        "trait" => 31,
        "true" => 32,
        "type" => 33,
        "unsafe" => 34,
        "use" => 35,
        "where" => 36,
        "while" => 37,
        _ => return None,
    })
}

#[cfg(test)]
mod tests {
    use super::{KEYWORDS, by_match, displace, fks, one_seed, sorted};
    use std::collections::HashMap;

    fn numbered(words: &[String]) -> Vec<(&str, u32)> {
        words.iter().map(String::as_str).zip(0..).collect()
    }

    /// Svaka reč iz skupa daje svoju vrednost, a svaka druga `None`.
    macro_rules! exact {
        ($map:expr, $pairs:expr, $others:expr) => {{
            let (map, model) = (
                $map,
                HashMap::<&str, u32>::from_iter($pairs.iter().copied()),
            );
            for &(word, value) in $pairs {
                assert_eq!(map.get(word), Some(value));
            }
            for word in $others {
                assert_eq!(map.get(word), model.get(word.as_str()).copied());
            }
        }};
    }

    #[test]
    fn same_as_hash_map() {
        for n in (0..60).chain([200, 1_000]) {
            for set in 0..30 {
                let words: Vec<String> = (0..n).map(|i| format!("{set}-{i}")).collect();
                let others: Vec<String> = (0..200).map(|i| format!("{set}-{}", i * 7)).collect();
                let pairs = numbered(&words);
                exact!(one_seed::Map::new(&pairs).unwrap(), &pairs, &others);
                exact!(fks::Map::new(&pairs).unwrap(), &pairs, &others);
                exact!(displace::Map::new(&pairs).unwrap(), &pairs, &others);
                exact!(sorted::Map::new(&pairs), &pairs, &others);
                if n == 1_000 {
                    break;
                }
            }
        }
    }

    #[test]
    fn places_as_promised() {
        for n in [1, 2, 10, 1_000] {
            let words: Vec<String> = (0..n).map(|i| format!("rec{i}")).collect();
            let pairs = numbered(&words);
            assert_eq!(one_seed::Map::new(&pairs).unwrap().places(), n * n);
            assert!(fks::Map::new(&pairs).unwrap().places() <= 4 * n);
            assert_eq!(displace::Map::new(&pairs).unwrap().places(), n);
        }
        // Zbir kvadrata je u proseku 2n − 1.
        let words: Vec<String> = (0..50_000).map(|i| format!("rec{i}")).collect();
        let places = fks::Map::new(&numbered(&words)).unwrap().places();
        assert!((95_000..105_000).contains(&places), "{places}");
    }

    #[test]
    fn repeated_word_is_refused() {
        let pairs = [("fn", 1), ("let", 2), ("fn", 3), ("mut", 4)];
        assert!(one_seed::Map::new(&pairs).is_none());
        assert!(fks::Map::new(&pairs).is_none());
        assert!(displace::Map::new(&pairs).is_none());
    }

    #[test]
    fn keywords() {
        let pairs: Vec<(&str, u32)> = KEYWORDS.into_iter().zip(0..).collect();
        let map = displace::Map::new(&pairs).unwrap();
        for word in KEYWORDS.into_iter().chain(["", "f", "fnn", "SELF"]) {
            let expected = KEYWORDS.iter().position(|k| *k == word).map(|i| i as u32);
            assert_eq!(by_match(word), expected);
            assert_eq!(map.get(word), expected);
        }
    }

    #[test]
    fn a_hundred_thousand() {
        let words: Vec<String> = (0..100_000).map(|i| format!("rec{i}")).collect();
        let pairs = numbered(&words);
        let map = displace::Map::new(&pairs).unwrap();
        assert!(
            pairs
                .iter()
                .all(|&(word, value)| map.get(word) == Some(value))
        );
        assert_eq!(map.places(), 100_000);
    }

    /// Početni primer sa stranice.
    #[test]
    fn page_example() {
        let words = ["mut", "let", "fn", "else", "if", "while", "for", "match"];
        let pairs: Vec<(&str, u32)> = words.into_iter().zip(1..).collect();
        let one = one_seed::Map::new(&pairs).unwrap();
        let two = fks::Map::new(&pairs).unwrap();
        let three = displace::Map::new(&pairs).unwrap();
        for word in ["while", "loop", "mut"] {
            let expected = pairs.iter().find(|p| p.0 == word).map(|p| p.1);
            assert_eq!(one.get(word), expected);
            assert_eq!(two.get(word), expected);
            assert_eq!(three.get(word), expected);
        }
        assert_eq!((one.places(), two.places(), three.places()), (64, 14, 8));
    }
}
