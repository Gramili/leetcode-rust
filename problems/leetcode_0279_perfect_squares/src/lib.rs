//! LeetCode 279: Perfect Squares.
//! https://leetcode.com/problems/perfect-squares/
//!
//! Vrati najmanji broj kvadrata celih brojeva čiji je zbir n. Isti kvadrat
//! sme da se ponovi. Broj n je od 1 do 10.000.

pub mod four_squares;
pub mod layers;
pub mod table;

pub type Solution = fn(i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("table", table::num_squares),
    ("layers", layers::num_squares),
    ("four_squares", four_squares::num_squares),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(n: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(n), expected, "{name}: n = {n}");
        }
    }

    /// Nezavisan uzor: skup zbirova od tačno jednog, dva, tri... kvadrata.
    fn sums_up_to(limit: usize) -> Vec<i32> {
        let squares: Vec<usize> = (1..).map(|r| r * r).take_while(|&s| s <= limit).collect();
        let mut answer = vec![0; limit + 1];
        let mut now = vec![0];
        for count in 1.. {
            let mut next = Vec::new();
            for &sum in &now {
                for s in squares.iter().take_while(|&&s| sum + s <= limit) {
                    if sum + s > 0 && answer[sum + s] == 0 {
                        answer[sum + s] = count;
                        next.push(sum + s);
                    }
                }
            }
            if next.is_empty() {
                return answer;
            }
            now = next;
        }
        unreachable!()
    }

    #[test]
    fn leetcode_examples() {
        check(12, 3); // 4 + 4 + 4, a ne 9 + 1 + 1 + 1
        check(13, 2); // 4 + 9
    }

    #[test]
    fn first_numbers() {
        let expected = [1, 2, 3, 1, 2, 3, 4, 2, 1, 2, 3, 3, 2, 3, 4, 1, 2, 2, 3, 2];
        for (n, count) in (1..).zip(expected) {
            check(n, count);
        }
    }

    #[test]
    fn borders() {
        check(1, 1);
        check(10_000, 1);
        check(9_999, 4); // 9999 = 8 * 1249 + 7
        check(9_998, 3);
        check(7_168, 4); // 7168 = 4^5 * 7
        check(8_192, 2); // 64 * 64 + 64 * 64
    }

    /// Svaki dozvoljen broj, svako rešenje.
    #[test]
    fn every_allowed_number() {
        let expected = sums_up_to(10_000);
        assert_eq!(expected.iter().max(), Some(&4));
        for n in 1..=10_000 {
            // tabela i pretraga kreću ispočetka za svako n, pa za sve dugo traju
            let slow = n % 37 == 0 || !(400..=9_980).contains(&n);
            for (name, solve) in SOLUTIONS {
                if slow || name == "four_squares" {
                    assert_eq!(solve(n), expected[n as usize], "{name}: n = {n}");
                }
            }
        }
    }

    /// Teorema važi za svaki broj, pa i daleko preko granice zadatka.
    #[test]
    fn beyond_the_limit() {
        for (n, count) in (0..).zip(sums_up_to(300_000)).skip(1) {
            assert_eq!(four_squares::num_squares(n), count, "n = {n}");
        }
        // najveći i32 je 2^31 - 1 = 8b + 7
        assert_eq!(four_squares::num_squares(i32::MAX), 4);
        // 46340 na kvadrat je najveći kvadrat u i32
        assert_eq!(four_squares::num_squares(2_147_395_600), 1);
        assert_eq!(four_squares::num_squares(2_147_395_601), 2);
    }
}
