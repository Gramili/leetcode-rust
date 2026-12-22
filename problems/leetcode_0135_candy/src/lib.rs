//! LeetCode 135: Candy.
//! https://leetcode.com/problems/candy/
//!
//! Deca stoje u redu, svako sa ocenom. Svako dobija bar jednu bombonu, a ko
//! ima veću ocenu od suseda, dobija više od tog suseda. Vrati najmanji
//! ukupan broj bombona.

pub mod brute_force;
pub mod by_rating;
pub mod slopes;
pub mod two_passes;

pub type Solver = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::candy),
    ("by_rating", by_rating::candy),
    ("two_passes", two_passes::candy),
    ("slopes", slopes::candy),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(ratings: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(ratings.to_vec()), expected, "{name}: {ratings:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 0, 2], 5);
        check(&[1, 2, 2], 4);
    }

    #[test]
    fn one_or_two_children() {
        check(&[7], 1);
        check(&[0, 0], 2);
        check(&[1, 2], 3);
        check(&[2, 1], 3);
    }

    #[test]
    fn peak_taller_than_both_slopes() {
        // Vrh mora da bude viši i od dužeg pada, ne samo od uspona.
        check(&[1, 2, 3, 2, 1], 9);
        check(&[1, 2, 5, 4, 3, 2, 1], 18);
        check(&[1, 3, 4, 5, 2], 11);
    }

    #[test]
    fn equal_neighbors_split_the_row() {
        check(&[1, 1, 1, 1], 4);
        check(&[3, 2, 1, 1, 2, 3], 12);
        check(&[1, 3, 3, 1], 6);
    }

    #[test]
    fn valleys() {
        check(&[5, 1, 5], 5);
        check(&[3, 1, 2, 1, 3], 8);
    }

    #[test]
    fn largest_inputs() {
        let n = 20_000;
        let rising: Vec<i32> = (0..n).collect();
        let falling: Vec<i32> = rising.iter().rev().copied().collect();
        let all = n * (n + 1) / 2;
        for (name, solve) in SOLUTIONS {
            if name != "brute_force" {
                assert_eq!(solve(rising.clone()), all, "{name}");
                assert_eq!(solve(falling.clone()), all, "{name}");
            }
        }
        // Brda: uspon pa pad, dužine 100, ocene do 20.000.
        let hills: Vec<i32> = (0..n).map(|i| 20_000 - (i % 200 - 100).abs()).collect();
        let expected = by_rating::candy(hills.clone());
        for (name, solve) in SOLUTIONS {
            if name != "brute_force" {
                assert_eq!(solve(hills.clone()), expected, "{name}");
            }
        }
    }

    #[test]
    fn random_against_brute_force() {
        let mut seed = 5_u64;
        let mut random = |limit: u64| {
            seed = seed * 48_271 % 2_147_483_647;
            (seed % limit) as i32
        };
        for _ in 0..5_000 {
            let n = 1 + random(30) as usize;
            let top = [2, 4, 20_001][random(3) as usize] as u64;
            let ratings: Vec<i32> = (0..n).map(|_| random(top)).collect();
            let expected = brute_force::candy(ratings.clone());
            check(&ratings, expected);
        }
    }
}
