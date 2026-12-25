//! LeetCode 319: Bulb Switcher.
//! https://leetcode.com/problems/bulb-switcher/
//!
//! Od n ugašenih sijalica se u krugu k prebaci svaka k-ta, za k od 1 do n.
//! Vrati koliko ih na kraju svetli. n je od 0 do 10^9.

pub mod count_squares;
pub mod divisor_parity;
pub mod simulation;
pub mod square_root;

pub type Solution = fn(i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("simulation", simulation::bulb_switch),
    ("divisor_parity", divisor_parity::bulb_switch),
    ("count_squares", count_squares::bulb_switch),
    ("square_root", square_root::bulb_switch),
];

#[cfg(test)]
mod tests {
    use super::*;

    const TOP: i32 = 1_000_000_000;

    #[test]
    fn leetcode_examples() {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(3), 1, "{name}");
            assert_eq!(solve(0), 0, "{name}");
            assert_eq!(solve(1), 1, "{name}");
        }
    }

    /// Svako n do 2.000, prema simulaciji po definiciji.
    #[test]
    fn every_small_n() {
        for n in 0..=2_000 {
            let expected = simulation::bulb_switch(n);
            for (name, solve) in SOLUTIONS {
                assert_eq!(solve(n), expected, "{name}: {n}");
            }
        }
    }

    #[test]
    fn larger() {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(99_855), 315, "{name}");
            assert_eq!(solve(99_856), 316, "{name}");
        }
    }

    #[test]
    fn largest() {
        for solve in [count_squares::bulb_switch, square_root::bulb_switch] {
            assert_eq!(solve(TOP), 31_622);
            assert_eq!(solve(TOP - 1), 31_622);
        }
    }

    /// Na svakom kvadratu, i broj pre i posle njega: tu bi pogrešno
    /// zaokružen koren promenio odgovor.
    #[test]
    fn around_every_square() {
        for k in 1..=46_340_i32 {
            assert_eq!(square_root::bulb_switch(k * k), k);
            assert_eq!(square_root::bulb_switch(k * k - 1), k - 1);
            assert_eq!(square_root::bulb_switch(k * k + 1), k);
        }
        assert_eq!(square_root::bulb_switch(i32::MAX), 46_340);
    }

    /// Na dozvoljenim ulazima isto što i celobrojni koren iz biblioteke.
    #[test]
    fn random_against_isqrt() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for _ in 0..1_000_000 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            let n = (state >> 20) as i32 & i32::MAX;
            let n = n % (TOP + 1);
            assert_eq!(square_root::bulb_switch(n), n.isqrt(), "{n}");
        }
    }
}
