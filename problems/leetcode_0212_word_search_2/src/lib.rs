//! LeetCode 212: Word Search II.
//! https://leetcode.com/problems/word-search-ii/
//!
//! Data je tabla slova i spisak reči. Vrati sve reči koje mogu da se
//! pročitaju idući sa polja na susedno (gore, dole, levo, desno), a da se u
//! jednoj reči nijedno polje ne upotrebi dvaput. Tabla je najviše 12 × 12, a
//! reči ima do 3 · 10⁴, svaka od 1 do 10 malih slova. Sve su različite.
//! Redosled u odgovoru nije važan.

pub mod prefix_map;
pub mod pruned_trie;
pub mod trie_walk;
pub mod word_by_word;

pub type Solver = fn(Vec<Vec<char>>, Vec<String>) -> Vec<String>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("word_by_word", word_by_word::find_words),
    ("prefix_map", prefix_map::find_words),
    ("trie_walk", trie_walk::find_words),
    ("pruned_trie", pruned_trie::find_words),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;

    fn check(rows: &[&str], words: &[&str], expected: &[&str]) {
        let mut expected = expected.to_vec();
        expected.sort_unstable();
        for (name, solve) in SOLUTIONS {
            let board = rows.iter().map(|row| row.chars().collect()).collect();
            let mut got = solve(board, words.iter().map(|w| w.to_string()).collect());
            got.sort_unstable();
            assert_eq!(got, expected, "{name}: {rows:?} {words:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(
            &["oaan", "etae", "ihkr", "iflv"],
            &["oath", "pea", "eat", "rain"],
            &["oath", "eat"],
        );
        check(&["ab", "cd"], &["abcb"], &[]);
    }

    #[test]
    fn edges() {
        check(&["a"], &["a"], &["a"]);
        check(&["a"], &["b", "aa"], &[]);
        // Ista reč može da se pročita na više načina, a prijavljuje se jednom.
        check(
            &["aa", "aa"],
            &["a", "aa", "aaa", "aaaa", "aaaaa"],
            &["a", "aa", "aaa", "aaaa"],
        );
        // Reč je početak druge, i tek duža je na kraju grane.
        check(
            &["abc"],
            &["abc", "ab", "b", "cb", "ca"],
            &["abc", "ab", "b", "cb"],
        );
        // Kraj reda i početak sledećeg nisu susedi.
        check(&["xxa", "bxx"], &["ab", "ba"], &[]);
        check(&["a", "b", "c"], &["abc", "cba", "ac"], &["abc", "cba"]);
    }

    /// Grana se skida dok je pretraga još u njoj, na drugom putu.
    #[test]
    fn pruning_keeps_the_rest() {
        check(
            &["aba", "bab", "aba"],
            &["ab", "aba", "abab", "ababababa", "ba", "bab", "abb"],
            &["ab", "aba", "abab", "ababababa", "ba", "bab"],
        );
    }

    #[test]
    fn largest_board_of_one_letter() {
        let rows = ["aaaaaaaaaaaa"; 12];
        let all: Vec<String> = (1..=10).map(|n| "a".repeat(n)).collect();
        let mut words: Vec<&str> = all.iter().map(String::as_str).collect();
        words.push("aaaaaaaaab");
        check(&rows, &words, &words[..10]);
    }

    #[test]
    fn largest_list() {
        // 30.000 reči, tabla sa svim slovima. Reč po reč bi ovde trajalo
        // dugo bez optimizacije, pa se poredi samo ostatak.
        let board: Vec<Vec<char>> = (0..12)
            .map(|r| {
                (0..12)
                    .map(|c| char::from(b'a' + ((r * 7 + c * 5) % 26) as u8))
                    .collect()
            })
            .collect();
        let words: Vec<String> = (0..30_000_usize)
            .map(|i| {
                (0..4)
                    .map(|k| char::from(b'a' + (i / 26_usize.pow(k) % 26) as u8))
                    .collect()
            })
            .collect();
        let sorted = |solve: Solver| {
            let mut got = solve(board.clone(), words.clone());
            got.sort_unstable();
            got
        };
        let expected = sorted(prefix_map::find_words);
        assert!(!expected.is_empty());
        assert_eq!(sorted(trie_walk::find_words), expected);
        assert_eq!(sorted(pruned_trie::find_words), expected);
    }

    /// Nezavisna provera: svi tekstovi sa table, put po put, bez rekurzije.
    fn all_texts(board: &[Vec<char>], longest: usize) -> HashSet<String> {
        let cells: Vec<(usize, usize)> = (0..board.len())
            .flat_map(|r| (0..board[0].len()).map(move |c| (r, c)))
            .collect();
        let mut paths: Vec<Vec<(usize, usize)>> = cells.iter().map(|&cell| vec![cell]).collect();
        let mut texts = HashSet::new();
        for _ in 0..longest {
            texts.extend(
                paths
                    .iter()
                    .map(|path| path.iter().map(|&(r, c)| board[r][c]).collect()),
            );
            let mut longer = Vec::new();
            for path in &paths {
                let (r, c) = path[path.len() - 1];
                for &(a, b) in &cells {
                    if a.abs_diff(r) + b.abs_diff(c) == 1 && !path.contains(&(a, b)) {
                        longer.push([path.as_slice(), &[(a, b)]].concat());
                    }
                }
            }
            paths = longer;
        }
        texts
    }

    #[test]
    fn random_against_all_paths() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        let (mut yes, mut no) = (0, 0);
        for _ in 0..500 {
            let kinds = 1 + next(4);
            let (rows, cols) = (1 + next(3), 1 + next(4));
            let mut text = |len: usize| -> String {
                (0..len).map(|_| char::from(b"abzq"[next(kinds)])).collect()
            };
            let board: Vec<String> = (0..rows).map(|_| text(cols)).collect();
            let mut words: Vec<String> = (0..12).map(|i| text(1 + i % 6)).collect();
            words.sort_unstable();
            words.dedup();
            let cells: Vec<Vec<char>> = board.iter().map(|row| row.chars().collect()).collect();
            let texts = all_texts(&cells, 6);
            let (found, missing): (Vec<&str>, Vec<&str>) = words
                .iter()
                .map(String::as_str)
                .partition(|&word| texts.contains(word));
            (yes, no) = (yes + found.len(), no + missing.len());
            let board: Vec<&str> = board.iter().map(String::as_str).collect();
            check(
                &board,
                &words.iter().map(String::as_str).collect::<Vec<_>>(),
                &found,
            );
        }
        // Slučajni ulazi moraju da pokriju oba odgovora.
        assert!(yes > 700 && no > 700, "{yes} {no}");
    }
}
