//! LeetCode 423: Reconstruct Original Digits from English.
//! https://leetcode.com/problems/reconstruct-original-digits-from-english/
//!
//! Slova engleskih naziva nekih cifara su izmešana u jedan tekst. Vrati
//! te cifre, uređene rastuće. Tekst ima od 1 do 10^5 malih slova, i
//! sigurno je nastao od celih reči.

pub mod backtracking;
pub mod solved_system;
pub mod unique_letters;

pub type Solution = fn(String) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("backtracking", backtracking::original_digits),
    ("unique_letters", unique_letters::original_digits),
    ("solved_system", solved_system::original_digits),
];

#[cfg(test)]
mod tests {
    use super::*;

    const WORDS: [&str; 10] = [
        "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
    ];

    struct Random(u64);
    impl Random {
        fn below(&mut self, limit: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 20) as usize % limit
        }
        /// Reči za date cifre, sa izmešanim slovima.
        fn scramble(&mut self, digits: &str) -> String {
            let mut s: Vec<u8> = digits
                .bytes()
                .flat_map(|d| WORDS[usize::from(d - b'0')].bytes())
                .collect();
            for i in (1..s.len()).rev() {
                s.swap(i, self.below(i + 1));
            }
            String::from_utf8(s).unwrap()
        }
    }

    fn check(solutions: &[(&str, Solution)], s: &str, expected: &str) {
        for (name, solve) in solutions {
            let got = solve(s.to_string());
            assert!(got == expected, "{name}: {s:.60}, {got:.30}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&SOLUTIONS, "owoztneoer", "012");
        check(&SOLUTIONS, "fviefuro", "45");
    }

    /// Svaka cifra sama, dvaput, i svake dve zajedno.
    #[test]
    fn single_and_pairs() {
        let mut random = Random(7);
        for (a, word) in WORDS.iter().enumerate() {
            check(&SOLUTIONS, word, &a.to_string());
            for b in a..10 {
                let digits = format!("{a}{b}");
                check(&SOLUTIONS, &random.scramble(&digits), &digits);
            }
        }
        check(&SOLUTIONS, &random.scramble("0123456789"), "0123456789");
    }

    /// Slova za „one“ postoje, a cifre 1 nema.
    #[test]
    fn misleading_words() {
        let mut random = Random(11);
        for digits in ["29", "249", "2224999", "0889", "04477", "2335688"] {
            check(&SOLUTIONS, &random.scramble(digits), digits);
        }
    }

    #[test]
    fn random() {
        let mut random = Random(0x9E37_79B9_7F4A_7C15);
        for round in 0..20_000 {
            let n = 1 + random.below(if round % 10 == 0 { 200 } else { 9 });
            let kinds = 1 + random.below(10);
            let first = random.below(11 - kinds);
            let mut digits: Vec<u8> = (0..n)
                .map(|_| b'0' + (first + random.below(kinds)) as u8)
                .collect();
            digits.sort_unstable();
            let digits = String::from_utf8(digits).unwrap();
            // pretraga je spora, pa dobija samo kratke tekstove
            let from = usize::from(n > 9);
            check(&SOLUTIONS[from..], &random.scramble(&digits), &digits);
        }
    }

    /// Najduži tekst: 100.000 slova, od svih deset cifara i od jedne.
    #[test]
    fn longest() {
        let mut random = Random(42);
        // svih deset reči ima 40 slova
        let digits: String = "0123456789"
            .chars()
            .flat_map(|d| std::iter::repeat_n(d, 2_500))
            .collect();
        let s = random.scramble(&digits);
        assert_eq!(s.len(), 100_000);
        check(&SOLUTIONS[1..], &s, &digits);
        check(&SOLUTIONS[1..], &"zero".repeat(25_000), &"0".repeat(25_000));
        check(
            &SOLUTIONS[1..],
            &"eight".repeat(20_000),
            &"8".repeat(20_000),
        );
    }
}
