//! LeetCode 91: Decode Ways.
//! https://leetcode.com/problems/decode-ways/
//!
//! Slova A do Z su zapisana kao brojevi 1 do 26, bez razmaka. Na koliko
//! načina dati niz cifara može da se pročita?

pub mod brute_force;
pub mod independent_runs;
pub mod memo;
pub mod two_variables;

pub type Solver = fn(String) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::num_decodings),
    ("memo", memo::num_decodings),
    ("two_variables", two_variables::num_decodings),
    ("independent_runs", independent_runs::num_decodings),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check_with(solutions: &[(&str, Solver)], s: &str, expected: i32) {
        for (name, solve) in solutions {
            assert_eq!(solve(s.to_string()), expected, "{name}: {s}");
        }
    }

    fn check(s: &str, expected: i32) {
        check_with(&SOLUTIONS, s, expected);
    }

    #[test]
    fn leetcode_examples() {
        check("12", 2);
        check("226", 3);
        check("06", 0);
    }

    #[test]
    fn single_digits() {
        check("0", 0);
        for digit in 1..=9 {
            check(&digit.to_string(), 1);
        }
    }

    /// Svaki dvocifren zapis, po pravilu iz zadatka.
    #[test]
    fn all_pairs() {
        for pair in 0..100 {
            let (a, b) = (pair / 10, pair % 10);
            let split = i32::from(a > 0 && b > 0);
            let joined = i32::from((10..=26).contains(&pair));
            check(&format!("{pair:02}"), split + joined);
        }
    }

    #[test]
    fn zeros() {
        check("10", 1);
        check("30", 0);
        check("100", 0);
        check("1001", 0);
        check("2101", 1);
        check("2101226", 5);
        check("110", 1);
        check("1110", 2);
    }

    /// Fibonačijevi brojevi, do poslednjeg koji staje u i32.
    #[test]
    fn all_ones() {
        check("1111111", 21);
        let fast = &SOLUTIONS[1..];
        check_with(fast, &"1".repeat(45), 1_836_311_903);
    }

    /// Sto cifara. U drugom slučaju je odgovor 0, a međuzbir ogroman.
    #[test]
    fn longest() {
        let fast = &SOLUTIONS[1..];
        check_with(fast, &"9".repeat(100), 1);
        check_with(fast, &format!("{}00", "1".repeat(98)), 0);
        check_with(fast, &"10".repeat(50), 1);
    }

    /// Nezavisna provera: ispisuju se sve podele teksta na delove.
    #[test]
    fn random_against_all_cuts() {
        let mut seed = 7_u64;
        let mut random = |limit: u64| {
            seed = seed * 48_271 % 2_147_483_647;
            seed % limit
        };
        for _ in 0..4_000 {
            let top = 2 + random(9).min(8);
            let s: String = (0..1 + random(9))
                .map(|_| (b'0' + random(top) as u8) as char)
                .collect();
            let gaps = s.len() - 1;
            let expected = (0..1_u32 << gaps)
                .filter(|cuts| {
                    let mut from = 0;
                    (1..=s.len())
                        .filter(|&to| to == s.len() || cuts >> (to - 1) & 1 == 1)
                        .all(|to| {
                            let part = &s[std::mem::replace(&mut from, to)..to];
                            !part.starts_with('0') && part.parse().is_ok_and(|x: u64| x <= 26)
                        })
                })
                .count();
            check(&s, expected as i32);
        }
    }
}
