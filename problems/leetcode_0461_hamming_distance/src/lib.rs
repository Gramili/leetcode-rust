//! LeetCode 461: Hamming Distance.
//! https://leetcode.com/problems/hamming-distance/
//!
//! Na koliko mesta se razlikuju binarni zapisi dva broja. Oba su od 0 do
//! 2^31 - 1.

pub mod bit_by_bit;
pub mod xor_clear_lowest;
pub mod xor_count_ones;

pub type Solver = fn(i32, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("bit_by_bit", bit_by_bit::hamming_distance),
    ("xor_clear_lowest", xor_clear_lowest::hamming_distance),
    ("xor_count_ones", xor_count_ones::hamming_distance),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(x: i32, y: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(x, y), expected, "{name}: {x}, {y}");
            assert_eq!(solve(y, x), expected, "{name}: {y}, {x}");
        }
    }

    /// Uzor bez operacija nad bitovima: dva teksta, znak po znak.
    fn expected(x: i32, y: i32) -> i32 {
        let (a, b) = (format!("{x:032b}"), format!("{y:032b}"));
        a.chars().zip(b.chars()).filter(|(p, q)| p != q).count() as i32
    }

    #[test]
    fn leetcode_examples() {
        check(1, 4, 2);
        check(3, 1, 1);
    }

    #[test]
    fn borders() {
        check(0, 0, 0);
        check(i32::MAX, i32::MAX, 0);
        check(0, i32::MAX, 31);
        check(0, 1 << 30, 1);
        // susedni brojevi, a razlikuju se svih 31 bit
        check((1 << 30) - 1, 1 << 30, 31);
    }

    #[test]
    fn all_small_pairs() {
        for x in 0..256 {
            for y in 0..256 {
                check(x, y, expected(x, y));
            }
        }
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut next = || {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 33) as i32
        };
        for _ in 0..50_000 {
            let (x, y) = (next(), next());
            check(x, y, expected(x, y));
            // brojevi koji se razlikuju na malo mesta
            let near = x ^ (next() & next() & next() & next());
            check(x, near, expected(x, near));
        }
    }

    /// Rastojanje je mera: preko trećeg broja ne može kraće.
    #[test]
    fn triangle() {
        let distance = xor_count_ones::hamming_distance;
        for a in 0..32 {
            for b in 0..32 {
                for c in 0..32 {
                    assert!(distance(a, c) <= distance(a, b) + distance(b, c));
                }
            }
        }
    }
}
