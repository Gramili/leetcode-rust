//! LeetCode 29: Divide Two Integers.
//! https://leetcode.com/problems/divide-two-integers/
//!
//! Podeli dva cela broja bez množenja, deljenja i ostatka pri deljenju.
//! Razlomljeni deo se odbacuje. Ako količnik ne staje u `i32`, vraća se
//! najbliža vrednost koja staje.

pub mod bit_by_bit;
pub mod doubling;
pub mod recursive;
pub mod repeated_subtraction;

pub type Solver = fn(i32, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("repeated_subtraction", repeated_subtraction::divide),
    ("doubling", doubling::divide),
    ("recursive", recursive::divide),
    ("bit_by_bit", bit_by_bit::divide),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Ispravan odgovor: ugrađeno deljenje, uz jedini slučaj koji ne staje.
    fn expected(dividend: i32, divisor: i32) -> i32 {
        dividend.checked_div(divisor).unwrap_or(i32::MAX)
    }

    fn check(dividend: i32, divisor: i32) {
        let quotient = expected(dividend, divisor);
        for (name, solve) in SOLUTIONS {
            // Oduzimanje bi za milijarde koraka trajalo predugo.
            if name == "repeated_subtraction" && quotient.unsigned_abs() > 1_000_000 {
                continue;
            }
            assert_eq!(
                solve(dividend, divisor),
                quotient,
                "{name}: {dividend} / {divisor}"
            );
        }
    }

    #[test]
    fn leetcode_examples() {
        check(10, 3);
        check(7, -3);
    }

    #[test]
    fn rounds_toward_zero() {
        for (a, b) in [(7, 2), (-7, 2), (7, -2), (-7, -2)] {
            check(a, b);
        }
        assert_eq!(bit_by_bit::divide(-7, 2), -3);
    }

    #[test]
    fn small_numbers_all_pairs() {
        for a in -70..=70 {
            for b in -70..=70 {
                if b != 0 {
                    check(a, b);
                }
            }
        }
    }

    #[test]
    fn only_overflow() {
        check(i32::MIN, -1);
        assert_eq!(bit_by_bit::divide(i32::MIN, -1), i32::MAX);
        // Isti količnik sa suprotnim znakom staje tačno.
        assert_eq!(bit_by_bit::divide(i32::MIN, 1), i32::MIN);
    }

    #[test]
    fn edges() {
        let edges = [
            i32::MIN,
            i32::MIN + 1,
            -(1 << 30) - 1,
            -(1 << 30),
            -2,
            -1,
            0,
            1,
            2,
            (1 << 30) - 1,
            1 << 30,
            i32::MAX - 1,
            i32::MAX,
        ];
        for a in edges {
            for b in edges {
                if b != 0 {
                    check(a, b);
                }
            }
        }
    }

    #[test]
    fn random_all_sizes() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = || {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state
        };
        for _ in 0..100_000 {
            // Pomeranje daje brojeve svih veličina, a ne samo ogromne.
            let a = (next() >> 32) as i32 >> (next() % 32);
            let b = (next() >> 32) as i32 >> (next() % 32);
            // Količnik do hiljadu, da bi i oduzimanje bilo provereno.
            if b != 0 && expected(a, b).unsigned_abs() <= 1_000 {
                check(a, b);
            } else if b != 0 {
                for (name, solve) in &SOLUTIONS[1..] {
                    assert_eq!(solve(a, b), expected(a, b), "{name}: {a} / {b}");
                }
            }
        }
    }
}
