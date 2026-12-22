//! LeetCode 69: Sqrt(x).
//! https://leetcode.com/problems/sqrtx/
//!
//! Za nenegativan ceo broj x vrati kvadratni koren zaokružen naniže, bez
//! gotovih funkcija za stepen i koren.

pub mod binary_search;
pub mod bit_by_bit;
pub mod linear;
pub mod newton;

pub type Solver = fn(i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("linear", linear::my_sqrt),
    ("binary_search", binary_search::my_sqrt),
    ("bit_by_bit", bit_by_bit::my_sqrt),
    ("newton", newton::my_sqrt),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(x: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(x), expected, "{name}: koren od {x}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(4, 2);
        check(8, 2);
    }

    #[test]
    fn smallest() {
        for (x, expected) in [(0, 0), (1, 1), (2, 1), (3, 1), (4, 2), (5, 2)] {
            check(x, expected);
        }
    }

    #[test]
    fn largest() {
        check(i32::MAX, 46_340);
        check(46_340 * 46_340, 46_340);
        check(46_340 * 46_340 - 1, 46_339);
    }

    #[test]
    fn around_every_square() {
        // Greška je najverovatnija tačno na kvadratu i odmah pored njega.
        // Spora petlja se proverava ređe, jer bi trajala predugo.
        for root in 1..=46_340 {
            let square = root * root;
            for (name, solve) in SOLUTIONS {
                if name == "linear" && root % 97 != 0 {
                    continue;
                }
                assert_eq!(solve(square - 1), root - 1, "{name}: {square} - 1");
                assert_eq!(solve(square), root, "{name}: {square}");
                assert_eq!(solve(square + 1), root.max(1), "{name}: {square} + 1");
            }
        }
    }

    #[test]
    fn every_small_number() {
        for x in 0..20_000 {
            check(x, x.isqrt());
        }
    }

    /// Svi brojevi od 0 do 2^31 - 1, oko minut u `--release`:
    /// `cargo test --release -p leetcode_0069_sqrt -- --ignored`
    #[test]
    #[ignore = "dve milijarde brojeva"]
    fn every_number() {
        for (name, solve) in &SOLUTIONS[2..] {
            let mut root = 0_i64;
            for x in 0..=i32::MAX {
                if (root + 1) * (root + 1) <= i64::from(x) {
                    root += 1;
                }
                assert_eq!(i64::from(solve(x)), root, "{name}: koren od {x}");
            }
        }
    }

    #[test]
    fn random_against_definition() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        for _ in 0..200_000 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            let x = (state >> 33) as i32 >> (state % 31);
            for (name, solve) in &SOLUTIONS[1..] {
                let root = i64::from(solve(x));
                let wanted = i64::from(x);
                assert!(
                    root * root <= wanted && (root + 1) * (root + 1) > wanted,
                    "{name}: koren od {x} nije {root}"
                );
            }
        }
    }
}
