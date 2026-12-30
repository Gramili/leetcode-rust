//! LeetCode 360: Sort Transformed Array.
//! https://leetcode.com/problems/sort-transformed-array/
//!
//! Niz je uređen rastuće. Na svaki broj se primeni f(x) = ax² + bx + c, a
//! rezultati treba opet da budu uređeni rastuće, po mogućstvu u O(n).
//! Do 200 brojeva; brojevi i a, b, c su od -100 do 100.

pub mod compute_and_sort;
pub mod from_vertex;
pub mod two_pointers;

pub type Solution = fn(Vec<i32>, i32, i32, i32) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("compute_and_sort", compute_and_sort::sort_transformed_array),
    ("from_vertex", from_vertex::sort_transformed_array),
    ("two_pointers", two_pointers::sort_transformed_array),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], (a, b, c): (i32, i32, i32), expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            let got = solve(nums.to_vec(), a, b, c);
            assert_eq!(got, expected, "{name}: {nums:?}, {a}x² + {b}x + {c}");
        }
    }

    /// Uzor: vrednosti u i64, uređene umetanjem.
    fn expected(nums: &[i32], (a, b, c): (i32, i32, i32)) -> Vec<i32> {
        let mut out: Vec<i64> = Vec::new();
        for x in nums.iter().map(|&x| i64::from(x)) {
            let v = i64::from(a) * x * x + i64::from(b) * x + i64::from(c);
            let at = out.iter().position(|&o| o > v).unwrap_or(out.len());
            out.insert(at, v);
        }
        out.into_iter().map(|v| i32::try_from(v).unwrap()).collect()
    }

    #[test]
    fn leetcode_examples() {
        check(&[-4, -2, 2, 4], (1, 3, 5), &[3, 9, 15, 33]);
        check(&[-4, -2, 2, 4], (-1, 3, 5), &[-23, -5, 1, 7]);
    }

    #[test]
    fn line_and_constant() {
        check(&[1, 2, 3], (0, 2, 1), &[3, 5, 7]);
        check(&[1, 2, 3], (0, -2, 1), &[-5, -3, -1]);
        check(&[-5, 0, 9], (0, 0, 7), &[7, 7, 7]);
    }

    #[test]
    fn borders() {
        check(&[3], (1, 1, 1), &[13]);
        check(&[3], (-1, 1, 1), &[-5]);
        check(&[2, 2, 2], (5, -20, 0), &[-20, -20, -20]);
        // ceo niz levo, pa desno od temena
        check(&[1, 2, 3], (1, -20, 0), &[-51, -36, -19]);
        check(&[1, 2, 3], (1, 20, 0), &[21, 44, 69]);
        // teme između dva broja, vrednosti u parovima jednake
        check(&[0, 1, 2, 3], (1, -3, 0), &[-2, -2, 0, 0]);
        check(&[0, 1, 2, 3], (-1, 3, 0), &[0, 0, 2, 2]);
        check(&[-100, 100], (100, 100, 100), &[990_100, 1_010_100]);
        check(&[-100, 100], (-100, -100, -100), &[-1_010_100, -990_100]);
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: i32| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as i32
        };
        for round in 0..40_000 {
            let n = 1 + below(if round % 50 == 0 { 200 } else { 9 });
            let top = 1 + below(100);
            let mut nums: Vec<_> = (0..n).map(|_| below(2 * top + 1) - top).collect();
            nums.sort_unstable();
            let small = 1 + below(100);
            let mut factor = || below(2 * small + 1) - small;
            let rule = (factor(), factor(), factor());
            check(&nums, rule, &expected(&nums, rule));
        }
    }
}
