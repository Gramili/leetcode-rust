//! LeetCode 291: Word Pattern II.
//! https://leetcode.com/problems/word-pattern-ii/
//!
//! Tekst bez razmaka treba iseći tako da prati obrazac: svako slovo znači
//! jednu nepraznu reč, a dva različita slova nikad istu. Obrazac i tekst
//! imaju od 1 do 20 malih slova.

pub mod all_splits;
pub mod budget;
pub mod lengths;
pub mod maps;

pub type Solution = fn(String, String) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("all_splits", all_splits::word_pattern_match),
    ("maps", maps::word_pattern_match),
    ("lengths", lengths::word_pattern_match),
    ("budget", budget::word_pattern_match),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(pattern: &str, s: &str, expected: bool) {
        for (name, solve) in SOLUTIONS {
            let got = solve(pattern.to_string(), s.to_string());
            assert_eq!(got, expected, "{name}: {pattern:?} {s:?}");
        }
    }

    /// Uzor: maska rezova, pa poređenje svaka dva dela, bez rekurzije.
    fn expected(pattern: &str, s: &str) -> bool {
        let (letters, n) = (pattern.as_bytes(), s.len());
        (0..1_u32 << (n - 1)).any(|mask| {
            if mask.count_ones() as usize + 1 != letters.len() {
                return false;
            }
            let mut words = Vec::new();
            let mut from = 0;
            for end in 1..=n {
                if end == n || mask >> (end - 1) & 1 == 1 {
                    words.push(&s[from..end]);
                    from = end;
                }
            }
            (0..words.len())
                .all(|j| (0..j).all(|i| (letters[i] == letters[j]) == (words[i] == words[j])))
        })
    }

    struct Random(u64);

    impl Random {
        fn below(&mut self, limit: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 20) as usize % limit
        }

        fn text(&mut self, length: usize, letters: usize) -> String {
            (0..length)
                .map(|_| char::from(b'a' + self.below(letters) as u8))
                .collect()
        }
    }

    #[test]
    fn leetcode_examples() {
        check("abab", "redblueredblue", true);
        check("aaaa", "asdasdasdasd", true);
        check("aabb", "xyzabcxzyabc", false);
    }

    #[test]
    fn borders() {
        check("a", "x", true);
        check("a", "xyz", true);
        check("ab", "x", false);
        check("ab", "xy", true);
        // dva slova ne smeju da dele reč, a druga podela ne postoji
        check("ab", "xx", false);
        check("ab", "xxx", true);
        check("aa", "xxx", false);
        check("aba", "xxxx", true);
        check("abc", "xxxxx", false);
        check("abc", "xxxxxx", true);
    }

    /// Prva reč koja se uklopi nije uvek prava.
    #[test]
    fn needs_backtracking() {
        check("abab", "xxyxxy", true);
        check("aba", "xxyxx", true);
        check("abba", "xyxyxyxy", false);
        check("abba", "xyxxxy", true);
        check("aab", "xyxyxyx", true);
    }

    /// Svi obrasci do četiri mesta nad tri slova, i svi tekstovi do sedam
    /// znakova nad dva slova.
    #[test]
    fn every_short_input() {
        let spell = |code: usize, base: usize, length: u32| -> String {
            (0..length)
                .map(|i| char::from(b'a' + (code / base.pow(i) % base) as u8))
                .collect()
        };
        for m in 1..=4 {
            for p in 0..3_usize.pow(m) {
                let pattern = spell(p, 3, m);
                for n in 1..=7 {
                    for t in 0..2_usize.pow(n) {
                        let s = spell(t, 2, n);
                        check(&pattern, &s, expected(&pattern, &s));
                    }
                }
            }
        }
    }

    /// Pola tekstova je sastavljeno po obrascu, a pola je slučajno.
    #[test]
    fn random() {
        let mut random = Random(0x9E37_79B9_7F4A_7C15);
        let mut yes = 0;
        for round in 0..4_000 {
            let (m, kinds) = (1 + random.below(7), 1 + random.below(5));
            let pattern = random.text(m, kinds);
            let s = if round % 2 == 0 {
                let words: Vec<String> = (0..5)
                    .map(|_| {
                        let length = 1 + random.below(3);
                        random.text(length, 2)
                    })
                    .collect();
                let all: String = pattern
                    .bytes()
                    .map(|c| words[usize::from(c - b'a')].as_str())
                    .collect();
                all[..all.len().min(13)].to_string()
            } else {
                let length = 1 + random.below(12);
                random.text(length, 2)
            };
            let answer = expected(&pattern, &s);
            yes += usize::from(answer);
            check(&pattern, &s, answer);
        }
        assert!((800..3_200).contains(&yes), "odgovora da: {yes}");
    }

    /// Najduži ulazi, i oni na kojima mora da se pregleda sve.
    #[test]
    fn longest() {
        check("abcdefghijklmnopqrst", "abcdefghijklmnopqrst", true);
        check("abcdefghijklmnopqrst", "tsrqponmlkjihgfedcba", true);
        check("abcdefghijklmnopqrst", "aaaaaaaaaaaaaaaaaaaa", false);
        check("aaaaaaaaaaaaaaaaaaaa", "aaaaaaaaaaaaaaaaaaaa", true);
        check("aaaaaaaaaaaaaaaaaaaa", "aaaaaaaaaaaaaaaaaaab", false);
        check("abcdefghijklmnopqrst", "abc", false);
        check("a", "abcdefghijklmnopqrst", true);
        // pet različitih dužina: 1 + 2 + 3 + 4 + 5 = 15, a šest traži 21
        check("abcde", "aaaaaaaaaaaaaaaaaaaa", true);
        check("abcdef", "aaaaaaaaaaaaaaaaaaaa", false);
        check("abcdefghij", "aaaaaaaaaaaaaaaaaaaa", false);
    }
}
