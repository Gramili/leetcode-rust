//! LeetCode 64: Minimum Path Sum.
//! https://leetcode.com/problems/minimum-path-sum/
//!
//! Svako polje tabele ima cenu. Vrati najmanji zbir cena na putu od gornjeg
//! levog do donjeg desnog ugla, ako se ide samo udesno i nadole.

pub mod brute_force;
pub mod dijkstra;
pub mod in_place;
pub mod one_row;

pub type Solver = fn(Vec<Vec<i32>>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::min_path_sum),
    ("dijkstra", dijkstra::min_path_sum),
    ("in_place", in_place::min_path_sum),
    ("one_row", one_row::min_path_sum),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(rows: &[&[i32]], expected: i32) {
        let grid: Vec<Vec<i32>> = rows.iter().map(|r| r.to_vec()).collect();
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(grid.clone()), expected, "{name}: {grid:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[&[1, 3, 1], &[1, 5, 1], &[4, 2, 1]], 7);
        check(&[&[1, 2, 3], &[4, 5, 6]], 12);
    }

    #[test]
    fn one_line() {
        check(&[&[5]], 5);
        check(&[&[0]], 0);
        check(&[&[1, 2, 3, 4]], 10);
        check(&[&[1], &[2], &[3]], 6);
    }

    #[test]
    fn greedy_step_is_a_trap() {
        // Jeftiniji prvi korak (1) vodi u skup kraj.
        check(&[&[1, 1, 9], &[2, 9, 9], &[1, 1, 1]], 6);
    }

    #[test]
    fn zeros() {
        check(&[&[0, 0, 0], &[0, 0, 0]], 0);
    }

    #[test]
    fn biggest_table() {
        for (name, solve) in &SOLUTIONS[1..] {
            assert_eq!(solve(vec![vec![200; 200]; 200]), 399 * 200, "{name}");
        }
    }

    /// Slučajne tabele do 6 x 6: sva rešenja se slažu sa grubom silom.
    #[test]
    fn random_grids() {
        let mut seed = 5_u64;
        let mut random = move |limit: u64| {
            seed = seed * 48_271 % 2_147_483_647;
            seed % limit
        };
        for _ in 0..3_000 {
            let (rows, cols) = (1 + random(6), 1 + random(6));
            let top = [2, 10, 201][random(3) as usize];
            let grid: Vec<Vec<i32>> = (0..rows)
                .map(|_| (0..cols).map(|_| random(top) as i32).collect())
                .collect();
            let expected = brute_force::min_path_sum(grid.clone());
            for (name, solve) in &SOLUTIONS[1..] {
                assert_eq!(solve(grid.clone()), expected, "{name}: {grid:?}");
            }
        }
    }
}
