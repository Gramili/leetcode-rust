//! LeetCode 172: Factorial Trailing Zeroes.
//! https://leetcode.com/problems/factorial-trailing-zeroes/
//!
//! Dat je n od 0 do 10^4. Vrati koliko nula ima na kraju dekadnog zapisa
//! broja n! = 1 · 2 · 3 · ... · n. Po dogovoru je 0! = 1.

pub mod big_product;
pub mod divide_by_five;
pub mod each_multiple;

pub type Solver = fn(i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("big_product", big_product::trailing_zeroes),
    ("each_multiple", each_multiple::trailing_zeroes),
    ("divide_by_five", divide_by_five::trailing_zeroes),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(n: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(n), expected, "{name}: {n}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(3, 0);
        check(5, 1);
        check(0, 0);
    }

    /// Kod stepena petice broj nula skače za više od jedan.
    #[test]
    fn powers_of_five() {
        check(4, 0);
        check(24, 4);
        check(25, 6);
        check(124, 28);
        check(125, 31);
        check(624, 152);
        check(625, 156);
    }

    /// 25! staje u `u128`, pa nule mogu da se vide i na običnom broju.
    #[test]
    fn matches_plain_product() {
        let mut product = 1_u128;
        for n in 0..=34 {
            product *= n.max(1) as u128;
            let text = product.to_string();
            let zeros = text.len() - text.trim_end_matches('0').len();
            check(n, zeros as i32);
        }
    }

    /// Za svaki n do 1.500 sva tri rešenja daju isto.
    #[test]
    fn all_agree() {
        for n in 0..=1_500 {
            check(n, divide_by_five::trailing_zeroes(n));
        }
    }

    #[test]
    fn largest_input() {
        check(10_000, 2_499);
        // preko granice zadatka: petlja sa deljenjem radi i za ceo i32
        assert_eq!(divide_by_five::trailing_zeroes(i32::MAX), 536_870_902);
    }
}
