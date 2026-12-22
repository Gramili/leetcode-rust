//! LeetCode 7: Reverse Integer.
//! https://leetcode.com/problems/reverse-integer/
//!
//! Dat je ceo broj `x` tipa i32. Vrati broj sa obrnutim ciframa, ili 0 ako
//! obrnut broj ne staje u 32 bita sa znakom.

pub mod checked_i32;
pub mod string_reverse;
pub mod wide_i64;

pub type Solver = fn(i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("string_reverse", string_reverse::reverse),
    ("wide_i64", wide_i64::reverse),
    ("checked_i32", checked_i32::reverse),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(x: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(x), expected, "{name}: x={x}");
        }
    }

    /// Sporo i nezavisno: računa u i128 i poredi sa granicama.
    fn expected(x: i32) -> i32 {
        let (mut rest, mut out) = (i128::from(x).abs(), 0_i128);
        while rest > 0 {
            out = out * 10 + rest % 10;
            rest /= 10;
        }
        let signed = if x < 0 { -out } else { out };
        if (i128::from(i32::MIN)..=i128::from(i32::MAX)).contains(&signed) {
            signed as i32
        } else {
            0
        }
    }

    #[test]
    fn leetcode_examples() {
        check(123, 321);
        check(-123, -321);
        check(120, 21);
    }

    #[test]
    fn zeros_at_the_end_disappear() {
        check(0, 0);
        check(10, 1);
        check(-900, -9);
        check(1_000_000_000, 1);
    }

    #[test]
    fn overflow_gives_zero() {
        check(1_534_236_469, 0);
        check(-1_534_236_469, 0);
        check(i32::MAX, 0);
        check(i32::MIN, 0);
    }

    /// Najveći obrnuti brojevi koji još staju u i32, i prvi koji ne staju.
    #[test]
    fn just_inside_and_outside_the_limit() {
        check(1_463_847_412, 2_147_483_641);
        check(-1_463_847_412, -2_147_483_641);
        check(2_147_447_412, 2_147_447_412);
        check(1_563_847_412, 0); // obrnuto: 2147483651
        check(-1_563_847_412, 0);
    }

    #[test]
    fn all_small_numbers() {
        for x in -100_000..=100_000 {
            check(x, expected(x));
        }
    }

    #[test]
    fn numbers_across_the_whole_range() {
        for x in (i32::MIN..=i32::MAX).step_by(9_973) {
            check(x, expected(x));
        }
    }
}
