//! LeetCode 425: Word Squares.
//! https://leetcode.com/problems/word-squares/
//!
//! Od datih reči iste dužine sastavi sve kvadrate u kojima se svaki red čita
//! isto kao kolona sa istim brojem. Ista reč sme da se upotrebi više puta.
//! Reči ima do 1.000, sve su različite, od malih slova, dugačke od 1 do 4
//! slova. Redosled u odgovoru nije važan.

pub mod prefix_map;
pub mod scan_all;
pub mod sorted_range;
pub mod trie_cells;

pub type Solution = fn(Vec<String>) -> Vec<Vec<String>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("scan_all", scan_all::word_squares),
    ("prefix_map", prefix_map::word_squares),
    ("sorted_range", sorted_range::word_squares),
    ("trie_cells", trie_cells::word_squares),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;

    fn check(words: &[String], expected: &[Vec<String>]) {
        let mut expected = expected.to_vec();
        expected.sort_unstable();
        for (name, solve) in SOLUTIONS {
            let mut got = solve(words.to_vec());
            got.sort_unstable();
            assert!(got == expected, "{name}: {words:?}");
        }
    }

    fn split(text: &str) -> Vec<String> {
        text.split_whitespace().map(String::from).collect()
    }

    fn check_text(words: &str, expected: &[&str]) {
        let expected: Vec<Vec<String>> = expected.iter().map(|s| split(s)).collect();
        check(&split(words), &expected);
    }

    /// Uzor: svaki izbor reči redom, i provera gotovog kvadrata.
    fn every_choice(words: &[String]) -> Vec<Vec<String>> {
        let size = words[0].len();
        let mut found = Vec::new();
        for mut code in 0..words.len().pow(size as u32) {
            let square: Vec<&String> = (0..size)
                .map(|_| {
                    let word = &words[code % words.len()];
                    code /= words.len();
                    word
                })
                .collect();
            let cell = |r: usize, c: usize| square[r].as_bytes()[c];
            if (0..size).all(|r| (0..r).all(|c| cell(r, c) == cell(c, r))) {
                found.push(square.into_iter().cloned().collect());
            }
        }
        found
    }

    #[test]
    fn leetcode_examples() {
        check_text(
            "area lead wall lady ball",
            &["ball area lead lady", "wall area lead lady"],
        );
        check_text(
            "abat baba atan atal",
            &["baba abat baba atal", "baba abat baba atan"],
        );
    }

    #[test]
    fn repeats_and_borders() {
        // dužina 1: svaka reč je za sebe kvadrat
        check_text("a", &["a"]);
        check_text("b a z", &["a", "b", "z"]);
        // ista reč u svakom redu, i ista reč u dva reda
        check_text("aaaa", &["aaaa aaaa aaaa aaaa"]);
        check_text("oko kuk", &["oko kuk oko"]);
        check_text("aa ab", &["aa aa", "aa ab"]);
        // nema kvadrata
        check_text("ab", &[]);
        check_text("abcd efgh", &[]);
        check_text("az bz cz", &[]);
        // primer sa stranice
        check_text(
            "oko kos osa kuk sok",
            &["oko kos osa", "oko kuk oko", "kos oko sok", "sok oko kos"],
        );
    }

    #[test]
    fn random_against_every_choice() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        };
        let (mut none, mut many) = (0, 0);
        for _ in 0..3_000 {
            let (size, letters) = (1 + below(5), 1 + below(5));
            let most = [26, 26, 20, 11, 6][size - 1];
            let mut seen = HashSet::new();
            for _ in 0..1 + below(most) {
                let word: String = (0..size)
                    .map(|_| char::from(b'a' + below(letters) as u8))
                    .collect();
                seen.insert(word);
            }
            let mut words: Vec<String> = seen.into_iter().collect();
            words.sort_unstable();
            for i in (1..words.len()).rev() {
                words.swap(i, below(i + 1));
            }
            let expected = every_choice(&words);
            none += usize::from(expected.is_empty());
            many += usize::from(expected.len() > 5);
            check(&words, &expected);
        }
        assert!(none > 300 && many > 300, "{none} {many}");
    }

    /// Sve reči od tri slova azbuke: slobodno je deset polja, dakle 3^10.
    #[test]
    fn every_word_of_three_letters() {
        let words: Vec<String> = (0..81_u32)
            .map(|k| {
                (0..4)
                    .map(|i| char::from(b'a' + (k / 3_u32.pow(i) % 3) as u8))
                    .collect()
            })
            .collect();
        for (name, solve) in SOLUTIONS {
            let squares = solve(words.clone());
            assert_eq!(squares.len(), 59_049, "{name}");
            let different: HashSet<&Vec<String>> = squares.iter().collect();
            assert_eq!(different.len(), 59_049, "{name}");
        }
    }

    /// Najduži spisak, 1.000 reči. Provera svih reči bi bez optimizacije
    /// trajala ceo minut, pa ona dobija samo prvih 200.
    #[test]
    fn longest_list() {
        let words: Vec<String> = (0..1_000_usize)
            .map(|k| {
                let k = k * 457 + 11;
                (0..4)
                    .map(|i| char::from(b'a' + (k / 14_usize.pow(i) % 14) as u8))
                    .collect()
            })
            .collect();
        assert_eq!(words.iter().collect::<HashSet<_>>().len(), 1_000);
        for (name, solve) in SOLUTIONS {
            let part = if name == "scan_all" { 200 } else { 1_000 };
            let sorted = |solve: Solution| {
                let mut squares = solve(words[..part].to_vec());
                squares.sort_unstable();
                squares
            };
            let expected = sorted(prefix_map::word_squares);
            assert!(!expected.is_empty());
            assert!(sorted(solve) == expected, "{name}");
        }
    }
}
