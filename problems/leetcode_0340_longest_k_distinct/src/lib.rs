//! LeetCode 340: Longest Substring with At Most K Distinct Characters.
//! https://leetcode.com/problems/longest-substring-with-at-most-k-distinct-characters/
//! (zadatak je na LeetCode-u premium)
//!
//! Dati su tekst `s` i broj `k`. Vrati dužinu najduže podniske
//! (neprekidnog dela) u kojoj je najviše `k` različitih znakova. Tekst
//! ima od 1 do 5 · 10⁴ znakova, a `k` je od 0 do 50.

pub mod brute_force;
pub mod last_seen;
pub mod steady_window;
pub mod window_counts;

pub type Solver = fn(String, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    (
        "brute_force",
        brute_force::length_of_longest_substring_k_distinct,
    ),
    (
        "last_seen",
        last_seen::length_of_longest_substring_k_distinct,
    ),
    (
        "window_counts",
        window_counts::length_of_longest_substring_k_distinct,
    ),
    (
        "steady_window",
        steady_window::length_of_longest_substring_k_distinct,
    ),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, k: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            let got = solve(s.to_string(), k);
            assert_eq!(got, expected, "{name}: {s:.40?}, k = {k}");
        }
    }

    /// Po definiciji: svaka podniska, i broj njenih različitih znakova.
    fn by_definition(s: &[u8], k: usize) -> i32 {
        let mut best = 0;
        for from in 0..s.len() {
            for to in from + 1..=s.len() {
                let mut kinds = s[from..to].to_vec();
                kinds.sort_unstable();
                kinds.dedup();
                if kinds.len() <= k {
                    best = best.max(to - from);
                }
            }
        }
        best as i32
    }

    #[test]
    fn leetcode_examples() {
        check("eceba", 2, 3);
        check("aa", 1, 2);
    }

    /// Za k = 0 sme samo prazan deo.
    #[test]
    fn zero_kinds() {
        check("a", 0, 0);
        check("abcabc", 0, 0);
    }

    #[test]
    fn more_kinds_than_present() {
        check("a", 1, 1);
        check("abc", 3, 3);
        check("abcabc", 50, 6);
    }

    /// Izlazi najdavnije viđen znak, a ne onaj koji je prvi ušao.
    #[test]
    fn oldest_use_leaves_first() {
        check("abcad", 3, 4);
        check("abacda", 3, 4);
        check("aabbccbbd", 2, 6);
    }

    /// Velika slova, cifre, razmak i znaci su različiti znakovi.
    #[test]
    fn any_ascii() {
        check("aA1 !aA", 4, 4);
        check("  !!  ", 1, 2);
        check("~\u{0}~\u{0}x", 2, 4);
    }

    struct Random(u64);
    impl Random {
        fn below(&mut self, limit: u64) -> u64 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 11) % limit
        }
        fn text(&mut self, n: usize, kinds: u64) -> String {
            (0..n)
                .map(|_| char::from(b' ' + self.below(kinds) as u8))
                .collect()
        }
    }

    #[test]
    fn random_against_definition() {
        let mut random = Random(0x2545_F491_4F6C_DD1D);
        for round in 0..3_000 {
            let s = random.text(1 + round % 25, 1 + round as u64 % 8);
            let k = random.below(9) as usize;
            check(&s, k as i32, by_definition(s.as_bytes(), k));
        }
    }

    /// Najveće ograničenje: 5 · 10⁴ znakova.
    #[test]
    fn largest_inputs() {
        let n = 50_000;
        let fast = |s: &str, k: i32, expected: i32| {
            for (name, solve) in &SOLUTIONS[1..] {
                assert_eq!(solve(s.to_string(), k), expected, "{name}");
            }
        };
        fast(&"a".repeat(n), 1, 50_000);
        fast(&"a".repeat(n), 0, 0);
        // 50 znakova u krug: za k = 50 sve, za 49 samo 49
        let round: String = (0..n).map(|i| char::from(b'0' + (i % 50) as u8)).collect();
        fast(&round, 50, 50_000);
        fast(&round, 49, 49);
        // slučajan tekst: sva četiri se slažu, i gruba sila je tu brza
        let mut random = Random(42);
        for (kinds, k) in [(26, 3), (90, 10), (90, 50), (4, 3)] {
            let s = random.text(n, kinds);
            check(
                &s,
                k,
                window_counts::length_of_longest_substring_k_distinct(s.clone(), k),
            );
        }
    }
}
