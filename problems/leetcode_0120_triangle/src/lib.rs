//! LeetCode 120: Triangle.
//! https://leetcode.com/problems/triangle/
//!
//! Najmanji zbir brojeva na putu od vrha trougla do dna, ako se u svakom
//! koraku silazi na jedno od dva susedna polja ispod.

pub mod bottom_up;
pub mod brute_force;
pub mod memo;
pub mod top_down;

pub type Solver = fn(Vec<Vec<i32>>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::minimum_total),
    ("memo", memo::minimum_total),
    ("top_down", top_down::minimum_total),
    ("bottom_up", bottom_up::minimum_total),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(rows: &[&[i32]], expected: i32) {
        let triangle: Vec<Vec<i32>> = rows.iter().map(|r| r.to_vec()).collect();
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(triangle.clone()), expected, "{name}: {triangle:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[&[2], &[3, 4], &[6, 5, 7], &[4, 1, 8, 3]], 11);
        check(&[&[-10]], -10);
    }

    #[test]
    fn small() {
        check(&[&[0]], 0);
        check(&[&[1], &[2, 3]], 3);
        check(&[&[1], &[3, 2]], 3);
    }

    /// Jeftiniji korak vodi u skup kraj, a najmanji brojevi po redovima
    /// (2, 3, 1, 1) ne leže na istom putu.
    #[test]
    fn traps() {
        check(&[&[2], &[3, 4], &[6, 7, 1], &[8, 5, 9, 1]], 8);
        check(&[&[-1], &[2, 3], &[1, -1, -3]], -1);
    }

    #[test]
    fn biggest() {
        for value in [10_000, -10_000] {
            let triangle: Vec<Vec<i32>> = (1..=200).map(|n| vec![value; n]).collect();
            for (name, solve) in &SOLUTIONS[1..] {
                assert_eq!(solve(triangle.clone()), 200 * value, "{name}");
            }
        }
    }

    /// Put uz samu levu i samu desnu ivicu, gde red odozgo ima izuzetke.
    #[test]
    fn along_the_edges() {
        for right in [false, true] {
            let triangle: Vec<Vec<i32>> = (0..50)
                .map(|r| {
                    (0..=r)
                        .map(|c| if c == if right { r } else { 0 } { 1 } else { 9 })
                        .collect()
                })
                .collect();
            for (name, solve) in &SOLUTIONS[1..] {
                assert_eq!(solve(triangle.clone()), 50, "{name}");
            }
        }
    }

    /// Nezavisna provera: svaki put zadat bitovima, jedan bit po koraku.
    #[test]
    fn random_against_all_paths() {
        let mut seed = 11_u64;
        let mut random = |limit: u64| {
            seed = seed * 48_271 % 2_147_483_647;
            (seed % limit) as i32
        };
        for _ in 0..2_000 {
            let rows = 1 + random(9) as usize;
            let top = [2, 20, 10_000][random(3) as usize];
            let triangle: Vec<Vec<i32>> = (1..=rows)
                .map(|n| (0..n).map(|_| random(2 * top + 1) - top as i32).collect())
                .collect();
            let expected = (0..1_u32 << (rows - 1))
                .map(|steps| {
                    let col = |row: usize| (steps & ((1 << row) - 1)).count_ones() as usize;
                    (0..rows).map(|row| triangle[row][col(row)]).sum::<i32>()
                })
                .min()
                .unwrap();
            for (name, solve) in SOLUTIONS {
                assert_eq!(solve(triangle.clone()), expected, "{name}: {triangle:?}");
            }
        }
    }
}
