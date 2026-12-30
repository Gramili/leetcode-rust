//! LeetCode 424: Longest Repeating Character Replacement.
//! https://leetcode.com/problems/longest-repeating-character-replacement/
//!
//! U tekstu od velikih slova sme da se izmeni najviše `k` slova. Vrati
//! dužinu najdužeg dela koji tada može da bude od jednog istog slova.
//! Tekst ima od 1 do 10^5 slova, a `k` je od 0 do dužine teksta.

pub mod brute_force;
pub mod steady_window;
pub mod window_per_letter;

pub type Solution = fn(String, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("brute_force", brute_force::character_replacement),
    (
        "window_per_letter",
        window_per_letter::character_replacement,
    ),
    ("steady_window", steady_window::character_replacement),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, k: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            let got = solve(s.to_string(), k);
            assert_eq!(got, expected, "{name}: {s:.40}, k = {k}");
        }
    }

    /// Po definiciji: svaki deo, i za svako slovo broj ostalih u njemu.
    fn by_definition(s: &[u8], k: usize) -> i32 {
        let mut best = 0;
        for from in 0..s.len() {
            for to in from + 1..=s.len() {
                let part = &s[from..to];
                let good = part
                    .iter()
                    .any(|a| part.iter().filter(|b| *b != a).count() <= k);
                if good {
                    best = best.max(to - from);
                }
            }
        }
        best as i32
    }

    #[test]
    fn leetcode_examples() {
        check("ABAB", 2, 4);
        check("AABABBA", 1, 4);
    }

    /// Bez izmena se traži najduži niz istih slova.
    #[test]
    fn no_changes() {
        check("A", 0, 1);
        check("ABC", 0, 1);
        check("ABBBCC", 0, 3);
        check("AAAA", 0, 4);
    }

    /// Kad izmena ima za sve, odgovor je ceo tekst, a ne više od toga.
    #[test]
    fn more_changes_than_letters() {
        check("A", 1, 1);
        check("ABCD", 3, 4);
        check("ABCD", 4, 4);
        check("ABCD", 100, 4);
        check("AAB", 1, 3);
        check("ABCD", i32::MAX, 4);
    }

    /// Rekord iz početka ostaje zapisan i kad ta slova izađu iz prozora.
    #[test]
    fn old_record_stays() {
        check("AAABCDEF", 1, 4);
        check("AAABCDDDDE", 1, 5);
        check("AAAABCBCBCBC", 2, 6);
        check("ABCDEFAAA", 0, 3);
    }

    struct Random(u64);
    impl Random {
        fn below(&mut self, limit: u64) -> u64 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 20) % limit
        }
        fn text(&mut self, n: usize, kinds: u64) -> String {
            (0..n)
                .map(|_| char::from(b'A' + self.below(kinds) as u8))
                .collect()
        }
    }

    #[test]
    fn random_against_definition() {
        let mut random = Random(0x2545_F491_4F6C_DD1D);
        for round in 0..6_000 {
            let kinds = 1 + random.below(6);
            let s = random.text(1 + round % 22, kinds);
            let k = random.below(s.len() as u64 + 2) as usize;
            check(&s, k as i32, by_definition(s.as_bytes(), k));
        }
        check("ZAZBZ", 2, 5);
    }

    /// Najduži tekst: slučajan, sve isto, i dva slova naizmenično.
    #[test]
    fn longest() {
        let n = 100_000;
        let fast = |s: &str, k: i32, expected: i32| {
            for (name, solve) in &SOLUTIONS[1..] {
                assert_eq!(solve(s.to_string(), k), expected, "{name}");
            }
        };
        fast(&"A".repeat(n), 0, 100_000);
        fast(&"AB".repeat(n / 2), 50_000, 100_000);
        fast(&"AB".repeat(n / 2), 49_999, 99_999);
        let mut random = Random(42);
        for (kinds, k) in [(26, 0), (26, 100), (2, 1_000), (26, 100_000)] {
            let s = random.text(n, kinds);
            let expected = window_per_letter::character_replacement(s.clone(), k);
            fast(&s, k, expected);
        }
        let s = random.text(n, 26);
        check(&s, 10, steady_window::character_replacement(s.clone(), 10));
    }
}
