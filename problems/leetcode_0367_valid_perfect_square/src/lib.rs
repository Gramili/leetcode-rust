//! LeetCode 367: Valid Perfect Square.
//! https://leetcode.com/problems/valid-perfect-square/
//!
//! Da li je pozitivan ceo broj num kvadrat nekog celog broja? Bez gotovih
//! funkcija za koren.

pub mod binary_search;
pub mod newton;
pub mod odd_numbers;

pub type Solution = fn(i32) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("odd_numbers", odd_numbers::is_perfect_square),
    ("binary_search", binary_search::is_perfect_square),
    ("newton", newton::is_perfect_square),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(num: i32, expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(num), expected, "{name}: {num}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(16, true);
        check(14, false);
    }

    #[test]
    fn largest() {
        check(i32::MAX, false);
        check(46_340 * 46_340, true);
        check(46_340 * 46_340 - 1, false);
        check(46_340 * 46_340 + 1, false);
    }

    /// Iznad najvećeg kvadrata: da je završna pretpostavka 46341, množenje
    /// bi se prelilo, a test u razvojnoj verziji to prekida.
    #[test]
    fn no_overflow_at_the_top() {
        for num in 46_340 * 46_340 + 1..=i32::MAX {
            assert!(!newton::is_perfect_square(num), "{num}");
            assert!(!binary_search::is_perfect_square(num), "{num}");
        }
    }

    #[test]
    fn every_small_number() {
        let squares: Vec<i32> = (1..200).map(|r| r * r).collect();
        for num in 1..39_000 {
            check(num, squares.contains(&num));
        }
    }

    /// Greška je najverovatnija na samom kvadratu i odmah pored njega.
    #[test]
    fn around_every_square() {
        for root in 2..=46_340 {
            let square = root * root;
            for (name, solve) in SOLUTIONS {
                // Sporo rešenje se proverava ređe, da test ne traje dugo.
                if name == "odd_numbers" && root % 97 != 0 {
                    continue;
                }
                assert!(solve(square), "{name}: {square}");
                assert!(!solve(square - 1), "{name}: {square} - 1");
                assert!(!solve(square + 1), "{name}: {square} + 1");
            }
        }
    }

    #[test]
    fn random() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        for _ in 0..100_000 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            let num = ((state >> 33) as i32 >> (state % 31)).max(1);
            let expected = num.isqrt().pow(2) == num;
            for (name, solve) in &SOLUTIONS[1..] {
                assert_eq!(solve(num), expected, "{name}: {num}");
            }
        }
    }

    /// Svi brojevi od 1 do 2^31 - 1, za dva brza rešenja, oko dva i po minuta:
    /// `cargo test --release -p leetcode_0367_valid_perfect_square -- --ignored`
    #[test]
    #[ignore = "dve milijarde brojeva"]
    fn every_number() {
        for (name, solve) in &SOLUTIONS[1..] {
            let mut root = 1_i64;
            for num in 1..=i32::MAX {
                if root * root < i64::from(num) {
                    root += 1;
                }
                assert_eq!(solve(num), root * root == i64::from(num), "{name}: {num}");
            }
        }
    }
}
