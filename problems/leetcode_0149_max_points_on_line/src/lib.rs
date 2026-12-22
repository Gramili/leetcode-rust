//! LeetCode 149: Max Points on a Line.
//! https://leetcode.com/problems/max-points-on-a-line/
//!
//! Date su različite tačke u ravni sa celim koordinatama. Vrati najveći broj
//! tačaka koje leže na jednoj pravoj.

pub mod brute_force;
pub mod slope_hash;
pub mod slope_sort;

pub type Solver = fn(Vec<Vec<i32>>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("brute_force", brute_force::max_points),
    ("slope_sort", slope_sort::max_points),
    ("slope_hash", slope_hash::max_points),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn pts(list: &[[i32; 2]]) -> Vec<Vec<i32>> {
        list.iter().map(|p| p.to_vec()).collect()
    }

    fn check(list: &[[i32; 2]], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(pts(list)), expected, "{name}: {list:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[[1, 1], [2, 2], [3, 3]], 3);
        check(&[[1, 1], [3, 2], [5, 3], [4, 1], [2, 3], [1, 4]], 4);
    }

    #[test]
    fn one_and_two_points() {
        check(&[[0, 0]], 1);
        check(&[[0, 0], [5, -7]], 2);
    }

    #[test]
    fn vertical_and_horizontal() {
        check(&[[2, 0], [2, 5], [2, -3], [0, 0], [7, 1]], 3);
        check(&[[0, 4], [5, 4], [-3, 4], [-3, 0], [1, 1]], 3);
    }

    /// Smer (4, 2) mora da bude isti kao (2, 1), a (−2, −1) isti kao (2, 1).
    #[test]
    fn reduced_and_opposite_directions() {
        check(&[[0, 0], [4, 2], [2, 1], [-2, -1], [1, 5]], 4);
    }

    /// Nagibi koji se u f64 razlikuju tek na devetoj decimali.
    #[test]
    fn nearly_equal_slopes() {
        check(
            &[[0, 0], [9_999, 10_000], [9_998, 9_999], [-10_000, -10_000]],
            2,
        );
        check(&[[0, 0], [10_000, 9_999], [-10_000, -9_999], [1, 1]], 3);
    }

    #[test]
    fn extreme_coordinates() {
        let list = [
            [-10_000, -10_000],
            [10_000, 10_000],
            [0, 0],
            [10_000, -10_000],
        ];
        check(&list, 3);
    }

    /// 300 tačaka, najviše koliko zadatak dozvoljava, sve na jednoj pravoj.
    #[test]
    fn largest_all_collinear() {
        let list: Vec<[i32; 2]> = (0..300).map(|k| [k * 66 - 9_900, 9_000 - k * 60]).collect();
        check(&list, 300);
    }

    fn random_points(seed: u64, n: usize, range: i32) -> Vec<[i32; 2]> {
        let mut s = seed;
        let mut out: Vec<[i32; 2]> = Vec::new();
        while out.len() < n {
            s ^= s << 13;
            s ^= s >> 7;
            s ^= s << 17;
            let p = [
                (s % (2 * range as u64 + 1)) as i32 - range,
                ((s >> 32) % (2 * range as u64 + 1)) as i32 - range,
            ];
            if !out.contains(&p) {
                out.push(p);
            }
        }
        out
    }

    #[test]
    fn random_small_grids_agree() {
        for seed in 1..600u64 {
            let list = random_points(seed * 2654435761, 1 + (seed % 12) as usize, 3);
            let expected = brute_force::max_points(pts(&list));
            check(&list, expected);
        }
    }

    #[test]
    fn largest_random_agree() {
        for (seed, range) in [(7u64, 10_000), (11, 20), (13, 10)] {
            let list = random_points(seed, 300, range);
            let expected = brute_force::max_points(pts(&list));
            check(&list, expected);
        }
    }
}
