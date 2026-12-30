//! LeetCode 422: Valid Word Square.
//! https://leetcode.com/problems/valid-word-square/
//!
//! Reči se napišu jedna ispod druge. Da li se svaki red čita isto kao kolona
//! sa istim brojem? Reči ima od 1 do 500, svaka od 1 do 500 malih slova, a
//! dužine smeju da se razlikuju.

pub mod columns;
pub mod every_letter;
pub mod one_per_pair;

pub type Solution = fn(Vec<String>) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("columns", columns::valid_word_square),
    ("every_letter", every_letter::valid_word_square),
    ("one_per_pair", one_per_pair::valid_word_square),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(words: &[String], expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(words.to_vec()), expected, "{name}: {words:?}");
        }
    }

    fn check_text(words: &str, expected: bool) {
        let words: Vec<String> = words.split(' ').map(String::from).collect();
        check(&words, expected);
    }

    /// Uzor: puna kvadratna tabela sa razmacima, pa svako polje sa svakim.
    fn expected(words: &[String]) -> bool {
        let longest = words.iter().map(String::len).max().unwrap();
        let side = longest.max(words.len());
        let mut table = vec![vec![b' '; side]; side];
        for (row, word) in table.iter_mut().zip(words) {
            row[..word.len()].copy_from_slice(word.as_bytes());
        }
        (0..side).all(|r| (0..side).all(|c| table[r][c] == table[c][r]))
    }

    #[test]
    fn leetcode_examples() {
        check_text("abcd bnrt crmy dtye", true);
        check_text("abcd bnrt crm dt", true);
        check_text("ball area read lady", false);
    }

    #[test]
    fn different_lengths() {
        check_text("a", true);
        // reč duža od broja reči: ispod nema reda
        check_text("ab", false);
        check_text("ab ba bc", false);
        check_text("ko ota", false);
        check_text("kos ok", false);
        // reči ima više nego što prva ima slova
        check_text("a b", false);
        check_text("ko ok s", false);
        // rupa: red 1 je kraći nego što kolona 1 traži
        check_text("kos o sok", false);
        check_text("kos ok sam", false);
        // kraći redovi koji se uklapaju
        check_text("korak ova rad a k", true);
        check_text("abc b c", true);
        check_text("abc bd c", true);
        // isti broj slova sa obe strane, ali ne jedno preko puta drugog
        check_text("a bcd", false);
        check_text("abc bd cde", false);
        check_text("abcd b c defg", false);
    }

    #[test]
    fn only_diagonal_differs_is_fine() {
        check_text("xa ay", true);
        check_text("xa by", false);
    }

    /// Svi oblici i sva slova iz male azbuke, bez izuzetka.
    #[test]
    fn every_small_input() {
        let mut texts = vec![String::new()];
        let mut from = 0;
        for _ in 0..3 {
            let to = texts.len();
            for k in from..to {
                for letter in ["a", "b"] {
                    texts.push(format!("{}{letter}", texts[k]));
                }
            }
            from = to;
        }
        let words = &texts[1..];
        let mut good = 0;
        for a in words {
            check(std::slice::from_ref(a), expected(std::slice::from_ref(a)));
            for b in words {
                let two = [a.clone(), b.clone()];
                check(&two, expected(&two));
                for c in words {
                    let three = [a.clone(), b.clone(), c.clone()];
                    good += usize::from(expected(&three));
                    check(&three, expected(&three));
                }
            }
        }
        assert!(good > 50);
    }

    /// Ispravan oblik, pa često jedna izmena: slovo, dodato ili oduzeto.
    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        };
        let mut seen = [0; 2];
        for _ in 0..30_000 {
            let n = 1 + below(8);
            // Dužine opadaju, a oblik je isti i kad se prevrne.
            let mut len = vec![0; n];
            for i in 0..n {
                let least = (0..i).filter(|&r| len[r] > i).count().max(1);
                let most = if i == 0 { n } else { len[i - 1] };
                len[i] = if i == 0 {
                    n
                } else if least > i {
                    i + below(most.max(i) - i + 1)
                } else {
                    least
                };
            }
            let mut words: Vec<Vec<u8>> = Vec::new();
            for i in 0..n {
                let word = (0..len[i].max(1)).map(|j| match words.get(j) {
                    Some(row) if j < i && i < row.len() => row[i],
                    _ => b'a' + below(3) as u8,
                });
                let word = word.collect();
                words.push(word);
            }
            let (r, letter) = (below(n), b'a' + below(3) as u8);
            match below(5) {
                0 => words[r].push(letter),
                1 if words[r].len() > 1 => drop(words[r].pop()),
                2 => {
                    let c = below(words[r].len());
                    words[r][c] = letter;
                }
                _ => {}
            }
            let words = words.into_iter().map(|w| String::from_utf8(w).unwrap());
            let words: Vec<String> = words.collect();
            let answer = expected(&words);
            seen[usize::from(answer)] += 1;
            check(&words, answer);
        }
        assert!(seen.iter().all(|&k| k > 5_000), "{seen:?}");
    }

    #[test]
    fn largest() {
        let letter = |r: usize, c: usize| char::from(b'a' + (r * c + r + c) as u8 % 26);
        let mut words: Vec<String> = (0..500)
            .map(|r| (0..500).map(|c| letter(r, c)).collect())
            .collect();
        check(&words, true);
        // poslednji par: (498, 499) i (499, 498)
        words[499].replace_range(498..499, "?");
        check(&words, false);
        let stairs: Vec<String> = (0..500)
            .map(|r| (0..500 - r).map(|c| letter(r, c)).collect())
            .collect();
        check(&stairs, true);
        check(&vec!["a".to_string(); 500], false);
        check(&["a".repeat(500)], false);
    }
}
