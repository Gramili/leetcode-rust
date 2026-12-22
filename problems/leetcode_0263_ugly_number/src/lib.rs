//! LeetCode 263: Ugly Number.
//! https://leetcode.com/problems/ugly-number/
//!
//! Ružan je pozitivan ceo broj čiji su prosti činioci samo 2, 3 i 5. Reci
//! da li je dati broj ružan. Dozvoljen je svaki i32, i nula i negativni.

pub mod divide_out;
pub mod factorize;
pub mod one_remainder;

pub type Solver = fn(i32) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("factorize", factorize::is_ugly),
    ("divide_out", divide_out::is_ugly),
    ("one_remainder", one_remainder::is_ugly),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Svi ružni brojevi koji staju u i32, napravljeni množenjem.
    fn all_ugly() -> Vec<i32> {
        let mut found = Vec::new();
        for a in 0..31 {
            for b in 0..20 {
                for c in 0..14 {
                    let product = 2_i128.pow(a) * 3_i128.pow(b) * 5_i128.pow(c);
                    found.extend(i32::try_from(product));
                }
            }
        }
        found.sort_unstable();
        found
    }

    fn check(n: i32, expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(n), expected, "{name}: {n}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(6, true);
        check(1, true);
        check(14, false);
    }

    #[test]
    fn zero_and_negative() {
        for n in [0, -1, -2, -6, -15, -1 << 30, i32::MIN, i32::MIN + 1] {
            check(n, false);
        }
    }

    #[test]
    fn borders() {
        check(i32::MAX, false); // prost broj
        check(1 << 30, true);
        check(3_i32.pow(19), true);
        check(5_i32.pow(13), true);
        check(2_125_764_000, true); // najveći ružan koji staje
        check(46_337 * 46_337, false); // kvadrat prostog, tik ispod granice
        check(7, false);
        check(49, false);
        check(2 * 3 * 5 * 7, false);
    }

    #[test]
    fn every_small_number() {
        let ugly = all_ugly();
        for n in -1_000..200_000 {
            check(n, ugly.binary_search(&n).is_ok());
        }
    }

    /// Svaki ružan broj, njegovi susedi i njegovi proizvodi sa 7, 11 i 13.
    #[test]
    fn every_ugly_number() {
        let ugly = all_ugly();
        assert_eq!(ugly.len(), 1_691);
        assert_eq!(ugly.last(), Some(&2_125_764_000));
        for &n in &ugly {
            check(n, true);
            check(-n, false);
            for near in [n - 1, n + 1] {
                check(near, ugly.binary_search(&near).is_ok());
            }
            for p in [7, 11, 13] {
                if let Some(bad) = n.checked_mul(p) {
                    check(bad, false);
                }
            }
        }
    }

    #[test]
    fn random() {
        let ugly = all_ugly();
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for _ in 0..20_000 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            let n = (state >> 20) as i32;
            check(n, ugly.binary_search(&n).is_ok());
        }
    }
}
