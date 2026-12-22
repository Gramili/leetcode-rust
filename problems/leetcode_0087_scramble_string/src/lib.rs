//! LeetCode 87: Scramble String.
//! https://leetcode.com/problems/scramble-string/
//!
//! Tekst se podeli na dva neprazna dela, delovi mogu da zamene mesta, pa
//! se isto radi sa svakim delom posebno. Može li `s1` da postane `s2`?

pub mod bit_rows;
pub mod brute_force;
pub mod letter_balance;
pub mod memo;

pub type Solver = fn(String, String) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::is_scramble),
    ("letter_balance", letter_balance::is_scramble),
    ("memo", memo::is_scramble),
    ("bit_rows", bit_rows::is_scramble),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;

    /// Gruba sila je spora i za desetak slova, pa dobija samo kratke.
    fn check(a: &str, b: &str, expected: bool) {
        for (name, solve) in SOLUTIONS {
            if name != "brute_force" || a.len() <= 8 {
                let got = solve(a.to_string(), b.to_string());
                assert_eq!(got, expected, "{name}: {a} {b}");
            }
        }
    }

    struct Rng(u64);

    impl Rng {
        fn next(&mut self, limit: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 % limit as u64) as usize
        }

        /// `n` slova od prvih `letters` u abecedi.
        fn word(&mut self, n: usize, letters: usize) -> Vec<u8> {
            (0..n).map(|_| b'a' + self.next(letters) as u8).collect()
        }

        fn shuffle(&mut self, word: &mut [u8]) {
            for i in (1..word.len()).rev() {
                word.swap(i, self.next(i + 1));
            }
        }

        /// Pravo mešanje po pravilima zadatka.
        fn scramble(&mut self, word: &mut [u8]) {
            if word.len() < 2 {
                return;
            }
            let k = 1 + self.next(word.len() - 1);
            let k = if self.next(2) == 0 {
                word.rotate_left(k);
                word.len() - k
            } else {
                k
            };
            let (left, right) = word.split_at_mut(k);
            self.scramble(left);
            self.scramble(right);
        }
    }

    fn text(word: &[u8]) -> String {
        String::from_utf8(word.to_vec()).unwrap()
    }

    #[test]
    fn leetcode_examples() {
        check("great", "rgeat", true);
        check("abcde", "caebd", false);
        check("a", "a", true);
    }

    #[test]
    fn small_cases() {
        check("a", "b", false);
        check("ab", "ba", true);
        check("aa", "ab", false);
        // Za tri različita slova može svaki redosled.
        for b in ["abc", "acb", "bac", "bca", "cab", "cba"] {
            check("abc", b, true);
        }
        // Od 24 redosleda četiri slova ne mogu samo ova dva.
        check("abcd", "bdac", false);
        check("abcd", "cadb", false);
    }

    /// Sve što može da nastane, dobijeno primenom pravila, a ne traženjem.
    fn all_scrambles(word: &[u8]) -> HashSet<Vec<u8>> {
        let mut out = HashSet::from([word.to_vec()]);
        for k in 1..word.len() {
            let right = all_scrambles(&word[k..]);
            for x in all_scrambles(&word[..k]) {
                for y in &right {
                    out.insert([&x[..], y].concat());
                    out.insert([y, &x[..]].concat());
                }
            }
        }
        out
    }

    #[test]
    fn matches_definition() {
        let mut rng = Rng(0x2545_F491_4F6C_DD1D);
        for round in 0..60 {
            let a = rng.word(1 + round % 6, 1 + round % 4);
            let reachable = all_scrambles(&a);
            for _ in 0..40 {
                let mut b = a.clone();
                rng.shuffle(&mut b);
                check(&text(&a), &text(&b), reachable.contains(&b));
            }
        }
    }

    /// Broj dostižnih redosleda različitih slova je poznat niz.
    #[test]
    fn counts_for_distinct_letters() {
        for (word, count) in [("ab", 2), ("abc", 6), ("abcd", 22), ("abcde", 90)] {
            assert_eq!(all_scrambles(word.as_bytes()).len(), count);
        }
    }

    #[test]
    fn longest_words() {
        let mut rng = Rng(0x9E37_79B9_7F4A_7C15);
        for letters in [1, 2, 3, 5, 26] {
            for _ in 0..10 {
                let a = rng.word(30, letters);
                let mut b = a.clone();
                rng.scramble(&mut b);
                for (name, solve) in &SOLUTIONS[2..] {
                    assert!(solve(text(&a), text(&b)), "{name}");
                }
                // Nasumičan redosled istih slova: rešenja moraju da se slože.
                rng.shuffle(&mut b);
                let expected = memo::is_scramble(text(&a), text(&b));
                assert_eq!(bit_rows::is_scramble(text(&a), text(&b)), expected);
            }
        }
    }

    /// Šesnaest slova `a` i jedno `c` teže isto koliko i sedamnaest `b`.
    /// Provera slova tu pogreši, ali samo tako što uđe u uzaludnu podelu.
    #[test]
    fn weight_collision_is_harmless() {
        let a = format!("x{}cy", "a".repeat(16));
        let b = format!("y{}x", "b".repeat(17));
        check(&a, &b, false);
    }
}
