//! LeetCode 492: Construct the Rectangle.
//! https://leetcode.com/problems/construct-the-rectangle/
//!
//! Za zadatu površinu vrati celobrojne strane `[L, W]`, tako da je
//! `L * W` tačno površina, `L >= W`, a razlika `L - W` najmanja moguća.
//! Površina je od 1 do 10^7.

pub mod down_from_root;
pub mod every_width;
pub mod prime_factors;

pub type Solution = fn(i32) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("every_width", every_width::construct_rectangle),
    ("down_from_root", down_from_root::construct_rectangle),
    ("prime_factors", prime_factors::construct_rectangle),
];

#[cfg(test)]
mod tests {
    use super::*;

    const MAX: i32 = 10_000_000;

    fn check(area: i32, expected: [i32; 2]) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(area), expected, "{name}: {area}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(4, [2, 2]);
        check(37, [37, 1]);
        check(122_122, [427, 286]);
    }

    #[test]
    fn borders() {
        check(1, [1, 1]);
        check(2, [2, 1]);
        check(3, [3, 1]);
        check(84, [12, 7]);
        check(MAX, [3_200, 3_125]);
        // Najveći prost, najveći kvadrat i dvostruki prost do granice.
        check(9_999_991, [9_999_991, 1]);
        check(9_998_244, [3_162, 3_162]);
        check(9_999_998, [9_999_998 / 2, 2]);
        // Kvadrat prostog i proizvod dva susedna prosta.
        check(3_137 * 3_137, [3_137, 3_137]);
        check(3_137 * 3_163, [3_163, 3_137]);
    }

    /// Koren kroz f64 je tačan oko svakog kvadrata, i na granici za i32.
    #[test]
    fn root_is_exact() {
        for k in 1..=46_340_i32 {
            let root = |x: i32| f64::from(x).sqrt() as i32;
            assert_eq!(root(k * k), k);
            assert_eq!(root(k * k - 1), k - 1);
        }
        assert_eq!(f64::from(i32::MAX).sqrt() as i32, 46_340);
    }

    /// Po definiciji: svi parovi, pa onaj sa najmanjom razlikom.
    #[test]
    fn every_small_area() {
        for area in 1..=3_000 {
            let [l, w] = (1..=area)
                .filter(|w| area % w == 0)
                .map(|w| [area / w, w])
                .filter(|[l, w]| l >= w)
                .min_by_key(|[l, w]| l - w)
                .unwrap();
            check(area, [l, w]);
        }
    }

    /// Dva brza rešenja međusobno, na svim površinama blizu granice.
    #[test]
    fn largest_areas() {
        for area in MAX - 20_000..=MAX {
            let expected = down_from_root::construct_rectangle(area);
            assert_eq!(prime_factors::construct_rectangle(area), expected);
        }
        for area in (1..MAX).step_by(9_973) {
            let expected = down_from_root::construct_rectangle(area);
            assert_eq!(prime_factors::construct_rectangle(area), expected);
        }
    }
}
