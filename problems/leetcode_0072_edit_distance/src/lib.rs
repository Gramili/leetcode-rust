//! LeetCode 72: Edit Distance.
//! https://leetcode.com/problems/edit-distance/
//!
//! Najmanji broj izmena (dodavanje, brisanje ili zamena jednog slova) kojima
//! prva reč postaje druga.

pub mod bit_columns;
pub mod brute_force;
pub mod diagonals;
pub mod one_row;

pub type Solver = fn(String, String) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::min_distance),
    ("one_row", one_row::min_distance),
    ("diagonals", diagonals::min_distance),
    ("bit_columns", bit_columns::min_distance),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check_with(solutions: &[(&str, Solver)], a: &str, b: &str, expected: i32) {
        for (name, solve) in solutions {
            // Rastojanje je isto u oba smera.
            let there = solve(a.to_string(), b.to_string());
            let back = solve(b.to_string(), a.to_string());
            assert_eq!((there, back), (expected, expected), "{name}: {a} {b}");
        }
    }

    fn check(a: &str, b: &str, expected: i32) {
        check_with(&SOLUTIONS, a, b, expected);
    }

    #[test]
    fn leetcode_examples() {
        check("horse", "ros", 3);
        check("intention", "execution", 5);
    }

    #[test]
    fn empty_words() {
        check("", "", 0);
        check("", "abc", 3);
        check("a", "", 1);
    }

    #[test]
    fn small_cases() {
        check("a", "a", 0);
        check("a", "b", 1);
        check("obala", "balon", 3);
        check("abcde", "bcdea", 2);
        check("aaaa", "aa", 2);
        check("ab", "ba", 2);
    }

    #[test]
    fn longest_words() {
        let (x, y) = ("a".repeat(500), "b".repeat(500));
        check_with(&SOLUTIONS[1..], &x, &y, 500);
        check_with(&SOLUTIONS[1..], &x, &x, 0);
        check_with(&SOLUTIONS[1..], &x, "", 500);
        check_with(&SOLUTIONS[1..], &x, "a", 499);
        check_with(&SOLUTIONS[1..], &"ab".repeat(250), &"ba".repeat(250), 2);
    }

    fn random() -> impl FnMut(u64) -> u64 {
        let mut seed = 11_u64;
        move |limit| {
            seed = seed * 48_271 % 2_147_483_647;
            seed % limit
        }
    }

    /// Kratke reči: sva rešenja se slažu sa grubom silom.
    #[test]
    fn random_short() {
        let mut random = random();
        for _ in 0..4_000 {
            let letters = 1 + random(4);
            let mut word = || -> String {
                (0..random(8))
                    .map(|_| (b'a' + random(letters) as u8) as char)
                    .collect()
            };
            let (a, b) = (word(), word());
            let expected = brute_force::min_distance(a.clone(), b.clone());
            check(&a, &b, expected);
        }
    }

    /// Dužine oko 64 i 128, gde se bitovi prelivaju u sledeći blok.
    #[test]
    fn random_around_blocks() {
        let mut random = random();
        for _ in 0..1_500 {
            let letters = [2, 4, 26][random(3) as usize];
            let mut word = || -> String {
                let length = [0, 1, 62, 126, 190][random(5) as usize] + random(5);
                (0..length)
                    .map(|_| (b'a' + random(letters) as u8) as char)
                    .collect()
            };
            let (a, b) = (word(), word());
            let expected = one_row::min_distance(a.clone(), b.clone());
            check_with(&SOLUTIONS[1..], &a, &b, expected);
        }
    }
}
