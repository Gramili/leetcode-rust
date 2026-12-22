//! LeetCode 165: Compare Version Numbers.
//! https://leetcode.com/problems/compare-version-numbers/
//!
//! Verzija je niz brojeva (revizija) razdvojenih tačkom, na primer `1.02.3`.
//! Uporedi dve verzije revizija po revizija. Vodeće nule se ne računaju, a
//! revizija koje nema vredi kao 0. Vrati -1, 0 ili 1.

pub mod digit_scan;
pub mod split_collect;
pub mod split_lazy;
pub mod text_compare;

pub type Solver = fn(String, String) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("split_collect", split_collect::compare_version),
    ("split_lazy", split_lazy::compare_version),
    ("text_compare", text_compare::compare_version),
    ("digit_scan", digit_scan::compare_version),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(a: &str, b: &str, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(a.into(), b.into()), expected, "{name}: {a:?} {b:?}");
            // zamena mesta menja znak odgovora
            assert_eq!(solve(b.into(), a.into()), -expected, "{name}: {b:?} {a:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check("1.2", "1.10", -1);
        check("1.01", "1.001", 0);
        check("1.0", "1.0.0.0", 0);
        check("0.1", "1.1", -1);
        check("1.0.1", "1", 1);
        check("7.5.2.4", "7.5.3", -1);
    }

    #[test]
    fn leading_and_trailing_zeros() {
        check("0", "0.0.0", 0);
        check("00", "0", 0);
        check("1.0.0.1", "1", 1);
        check("1.000000010", "1.9", 1);
        check("01", "1.0.0", 0);
    }

    #[test]
    fn text_order_is_not_number_order() {
        check("1.9", "1.10", -1);
        check("2", "10", -1);
        check("1.100", "1.99", 1);
    }

    #[test]
    fn largest_revisions() {
        check("2147483647", "2147483646", 1);
        check("1.2147483647", "1.02147483647", 0);
        check("0.2147483647.1", "0.2147483647", 1);
    }

    #[test]
    fn longest_versions() {
        let a = vec!["1"; 250].join(".");
        let mut b = a.clone();
        b.replace_range(b.len() - 1.., "2");
        check(&a, &b, -1);
        check(&a, &a, 0);
        check(&format!("1{}", ".0".repeat(249)), "1", 0);
    }

    /// Slučajne verzije, prema proveri koja ne zavisi ni od jednog rešenja:
    /// vektori brojeva dopunjeni nulama do iste dužine.
    #[test]
    fn random_versions() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut next = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state % limit
        };
        for _ in 0..3_000 {
            let mut make = || -> Vec<u64> { (0..1 + next(5)).map(|_| next(4)).collect() };
            let (x, y) = (make(), make());
            let width = x.len().max(y.len());
            let pad = |v: &[u64]| {
                let mut v = v.to_vec();
                v.resize(width, 0);
                v
            };
            let expected = pad(&x).cmp(&pad(&y)) as i32;
            let mut text = |v: &[u64]| -> String {
                let zeros = |k: u64| "0".repeat(k as usize);
                v.iter()
                    .map(|r| format!("{}{r}", zeros(next(3))))
                    .collect::<Vec<_>>()
                    .join(".")
            };
            check(&text(&x), &text(&y), expected);
        }
    }
}
