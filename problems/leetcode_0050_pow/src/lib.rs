//! LeetCode 50: Pow(x, n).
//! https://leetcode.com/problems/powx-n/
//!
//! Izračunaj x na n, gde je x decimalan broj, a n ceo broj iz opsega i32.

pub mod logarithm;
pub mod recursive;
pub mod repeated;
pub mod squaring;

pub type Solver = fn(f64, i32) -> f64;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("repeated", repeated::my_pow),
    ("logarithm", logarithm::my_pow),
    ("recursive", recursive::my_pow),
    ("squaring", squaring::my_pow),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Decimalni brojevi se ne porede sa ==, nego sa dozvoljenom greškom.
    fn close(a: f64, b: f64, tolerance: f64) -> bool {
        a == b || (a - b).abs() <= tolerance * a.abs().max(b.abs())
    }

    fn check(x: f64, n: i32, expected: f64) {
        for (name, solve) in SOLUTIONS {
            // Dve milijarde množenja bi u testu trajale predugo.
            if name == "repeated" && n.unsigned_abs() > 1_000_000 {
                continue;
            }
            let got = solve(x, n);
            assert!(
                close(got, expected, 1e-9),
                "{name}: {x}^{n} = {got}, a treba {expected}"
            );
        }
    }

    #[test]
    fn leetcode_examples() {
        check(2.0, 10, 1024.0);
        check(2.1, 3, 9.261);
        check(2.0, -2, 0.25);
    }

    #[test]
    fn zero_and_one() {
        check(5.5, 0, 1.0);
        check(0.0, 0, 1.0);
        check(0.0, 3, 0.0);
        check(0.0, -1, f64::INFINITY);
        check(1.0, i32::MAX, 1.0);
    }

    #[test]
    fn smallest_exponent() {
        check(1.0, i32::MIN, 1.0);
        check(-1.0, i32::MIN, 1.0);
        check(-1.0, i32::MAX, -1.0);
        check(2.0, i32::MIN, 0.0);
    }

    #[test]
    fn signs() {
        check(-2.0, 3, -8.0);
        check(-2.0, 4, 16.0);
        check(-2.0, -3, -0.125);
        check(-0.5, -2, 4.0);
    }

    #[test]
    fn whole_numbers_are_exact() {
        // Dok proizvod staje u 53 bita, množenje uopšte ne zaokružuje.
        for x in -12..=12_i64 {
            for n in 0..=14_u32 {
                let expected = x.pow(n) as f64;
                for solve in [repeated::my_pow, recursive::my_pow, squaring::my_pow] {
                    assert_eq!(solve(x as f64, n as i32), expected);
                }
            }
        }
        // Preko logaritma se dobije broj blizu 1000, ali ne 1000.
        assert_ne!(logarithm::my_pow(10.0, 3), 1000.0);
    }

    #[test]
    fn random_against_powf() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = || {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state >> 11
        };
        for _ in 0..20_000 {
            let n = (next() % 2_001) as i32 - 1_000;
            // Rezultat ostaje između e^-9 i e^9, kao u zadatku.
            let goal = (next() % 18_000) as f64 / 1_000.0 - 9.0;
            let x = (goal / f64::from(n.abs().max(1))).exp();
            check(x, n, x.powf(f64::from(n)));
            check(-x, n, (-x).powf(f64::from(n)));
        }
    }
}
