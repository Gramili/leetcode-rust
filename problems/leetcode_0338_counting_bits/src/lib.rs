//! LeetCode 338: Counting Bits.
//! https://leetcode.com/problems/counting-bits/
//!
//! Za svaki broj od 0 do n vrati koliko jedinica ima u binarnom zapisu.
//! n je od 0 do 10^5. Dodatno pitanje traži O(n), u jednom prolazu, i bez
//! gotove funkcije za brojanje jedinica.

pub mod doubling;
pub mod each_number;
pub mod half;
pub mod neighbour;

pub type Solution = fn(i32) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("each_number", each_number::count_bits),
    ("neighbour", neighbour::count_bits),
    ("half", half::count_bits),
    ("doubling", doubling::count_bits),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Uzor bez računa nad bitovima: jedinice u tekstu.
    fn expected(n: i32) -> Vec<i32> {
        (0..=n)
            .map(|i| format!("{i:b}").matches('1').count() as i32)
            .collect()
    }

    fn check(n: i32) {
        let expected = expected(n);
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(n), expected, "{name}: n = {n}");
        }
    }

    #[test]
    fn leetcode_examples() {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(2), [0, 1, 1], "{name}");
            assert_eq!(solve(5), [0, 1, 1, 2, 1, 2], "{name}");
        }
    }

    /// Svaka dužina, pa i nula i mesta oko svakog stepena dvojke.
    #[test]
    fn every_small_n() {
        for n in 0..=600 {
            check(n);
        }
    }

    #[test]
    fn around_powers_of_two() {
        for k in 10..17 {
            for n in [(1 << k) - 1, 1 << k, (1 << k) + 1] {
                check(n);
            }
        }
    }

    #[test]
    fn largest_allowed() {
        check(100_000);
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for _ in 0..60 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            check(((state >> 20) % 100_001) as i32);
        }
    }
}
