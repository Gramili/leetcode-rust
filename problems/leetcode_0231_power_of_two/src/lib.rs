//! LeetCode 231: Power of Two.
//! https://leetcode.com/problems/power-of-two/
//!
//! Da li je ceo broj n stepen dvojke, to jest da li postoji ceo broj x za
//! koji je n = 2^x. Dozvoljen je svaki i32, i nula i negativni.

pub mod clear_lowest;
pub mod divides;
pub mod halving;

pub type Solver = fn(i32) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("halving", halving::is_power_of_two),
    ("divides", divides::is_power_of_two),
    ("clear_lowest", clear_lowest::is_power_of_two),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Uzor koji ne koristi nijedno rešenje: broj je u spisku svih 31.
    fn expected(n: i32) -> bool {
        (0..31).any(|x| i64::from(n) == 1_i64 << x)
    }

    fn check(n: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(n), expected(n), "{name}: {n}");
        }
    }

    #[test]
    fn leetcode_examples() {
        for (name, solve) in SOLUTIONS {
            assert!(solve(1), "{name}");
            assert!(solve(16), "{name}");
            assert!(!solve(3), "{name}");
        }
    }

    #[test]
    fn borders() {
        for n in [0, -1, -2, i32::MIN, i32::MIN + 1, i32::MAX, 1 << 30] {
            check(n);
        }
    }

    /// Svaki stepen dvojke, njegovi susedi, i sve to sa minusom.
    #[test]
    fn every_power_and_neighbours() {
        for x in 0..31 {
            for near in -2..=2 {
                check((1 << x) + near);
                check(-(1 << x) + near);
            }
        }
    }

    /// Svaki broj sa najviše dve jedinice, i kao negativan.
    #[test]
    fn two_bits() {
        for a in 0..32 {
            for b in 0..32 {
                check((1_u32 << a | 1 << b) as i32);
            }
        }
    }

    #[test]
    fn small_and_random() {
        (-5_000..5_000).for_each(check);
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for _ in 0..200_000 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            check((state >> 16) as i32);
        }
    }

    /// Šta bi svaka provera rekla kad ne bi bilo uslova n > 0. Ovo su
    /// brojke iz teksta na stranici.
    #[test]
    fn why_the_sign_check_is_needed() {
        let cleared = |n: i32| n & n.wrapping_sub(1) == 0;
        assert!(cleared(0) && cleared(i32::MIN));
        assert!((i32::MIN + 1..0).step_by(997).all(|n| !cleared(n)));
        // tačno jedna jedinica: nula ispadne sama, ali i32::MIN prolazi
        assert_eq!(0_i32.count_ones(), 0);
        assert_eq!(i32::MIN.count_ones(), 1);
        // deljivost: nula prekida program, a prolazi 31 negativan broj
        assert_eq!((1_i32 << 30).checked_rem(0), None);
        let wrong = (0..32).filter(|&x| (1_i32 << 30) % (-1_i32 << x) == 0);
        assert_eq!(wrong.count(), 31);
        assert_ne!((1_i32 << 30) % i32::MIN, 0);
    }
}
