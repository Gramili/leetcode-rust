//! LeetCode 201: Bitwise AND of Numbers Range.
//! https://leetcode.com/problems/bitwise-and-of-numbers-range/
//!
//! Presek po bitovima svih celih brojeva od `left` do `right`, sa oba kraja.

pub mod brute_force;
pub mod clear_lowest;
pub mod highest_difference;
pub mod shift_both;

pub type Solver = fn(i32, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::range_bitwise_and),
    ("shift_both", shift_both::range_bitwise_and),
    ("clear_lowest", clear_lowest::range_bitwise_and),
    ("highest_difference", highest_difference::range_bitwise_and),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(left: i32, right: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(left, right), expected, "{name}: {left}..={right}");
        }
    }

    /// Poredi međusobno, bez petlje po opsegu: ona za milijardu brojeva u
    /// razvojnoj verziji traje predugo.
    fn check_fast(left: i32, right: i32, expected: i32) {
        for (name, solve) in &SOLUTIONS[1..] {
            assert_eq!(solve(left, right), expected, "{name}: {left}..={right}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(5, 7, 4);
        check(0, 0, 0);
        check(1, i32::MAX, 0);
    }

    /// Presek samo krajeva nije odgovor: 44 & 53 je 36, a 45 & 53 je 37.
    #[test]
    fn ends_are_not_enough() {
        check(44, 53, 32);
        check(45, 53, 32);
        assert_ne!(44 & 53, 32);
    }

    /// Jedan jedini broj: krajevi se nigde ne razlikuju.
    #[test]
    fn single_number() {
        for x in [0, 1, 6, 1 << 30, i32::MAX - 1, i32::MAX] {
            check(x, x, x);
        }
    }

    /// Kad opseg pređe stepen dvojke, ne ostaje ništa.
    #[test]
    fn crossing_a_power_of_two() {
        for k in 0..31 {
            let power = 1 << k;
            check(power - 1, power, 0);
            check_fast(1, power, i32::from(k == 0));
            check_fast(0, power, 0);
            // od samog stepena do kraja iste dužine on ostaje
            check_fast(power, power - 1 + power, power);
        }
    }

    /// Najveći broj je i poslednji u opsegu: brojač ne sme da ga preskoči.
    #[test]
    fn largest_numbers() {
        check(i32::MAX - 1, i32::MAX, i32::MAX - 1);
        check(i32::MAX - 100, i32::MAX, i32::MAX - 127);
        check_fast(1 << 30, i32::MAX, 1 << 30);
        check_fast(0, i32::MAX, 0);
    }

    #[test]
    fn every_small_range() {
        for left in 0..130 {
            let mut expected = left;
            for right in left..130 {
                expected &= right;
                check(left, right, expected);
            }
        }
    }

    #[test]
    fn random_ranges() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut next = || {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 33) as i32
        };
        for _ in 0..20_000 {
            let left = next();
            // kratak opseg: proverava se i petljom po brojevima
            let right = left.saturating_add(next() % 300);
            check(left, right, (left..=right).fold(left, |all, x| all & x));
            // dug opseg: prefiks u tekstu, nezavisno od rešenja
            let (a, b) = (next(), next());
            let (low, high) = (a.min(b), a.max(b));
            let (x, y) = (format!("{low:032b}"), format!("{high:032b}"));
            let same = x.bytes().zip(y.bytes()).take_while(|(p, q)| p == q);
            let same = same.count();
            let text = x[..same].to_string() + &"0".repeat(32 - same);
            check_fast(low, high, i32::from_str_radix(&text, 2).unwrap());
        }
    }
}
