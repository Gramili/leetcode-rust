//! LeetCode 63: Unique Paths II.
//! https://leetcode.com/problems/unique-paths-ii/
//!
//! Koliko ima puteva od gornjeg levog do donjeg desnog ugla tabele, ako se
//! ide samo udesno i nadole, a polja sa jedinicom su prepreke.

pub mod around_obstacles;
pub mod brute_force;
pub mod memo;
pub mod one_row;

pub type Solver = fn(Vec<Vec<i32>>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::unique_paths_with_obstacles),
    ("memo", memo::unique_paths_with_obstacles),
    (
        "around_obstacles",
        around_obstacles::unique_paths_with_obstacles,
    ),
    ("one_row", one_row::unique_paths_with_obstacles),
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
        check(&[&[0, 0, 0], &[0, 1, 0], &[0, 0, 0]], 2);
        check(&[&[0, 1], &[0, 0]], 1);
    }

    #[test]
    fn blocked_ends() {
        check(&[&[1]], 0);
        check(&[&[0]], 1);
        check(&[&[1, 0], &[0, 0]], 0);
        check(&[&[0, 0], &[0, 1]], 0);
    }

    #[test]
    fn walls() {
        check(&[&[0, 1, 0]], 0);
        check(&[&[0], &[0], &[0]], 1);
        // Kosi zid preko cele tabele.
        check(&[&[0, 0, 1], &[0, 1, 0], &[1, 0, 0]], 0);
        // Prepreka u prvoj koloni gasi sve ispod sebe u toj koloni.
        check(&[&[0, 0], &[1, 0], &[0, 0]], 1);
    }

    /// Najveća tabela: prepreka tik ispred cilja pravi ćorsokak u koji vodi
    /// mnogo više puteva nego što staje u 32, pa i u 64 bita.
    #[test]
    fn dead_end_overflows() {
        let mut grid = vec![vec![0; 100]; 100];
        grid[98][1..].fill(1);
        for (name, solve) in &SOLUTIONS[1..] {
            assert_eq!(solve(grid.clone()), 1, "{name}");
        }
        let mut grid = vec![vec![0; 100]; 100];
        for row in &mut grid[..99] {
            row[99] = 1;
        }
        grid[99][..98].fill(1);
        grid[99][98] = 1;
        for (name, solve) in &SOLUTIONS[1..] {
            assert_eq!(solve(grid.clone()), 0, "{name}");
        }
    }

    /// Slučajne tabele do 7 x 7, prema tabeli u u128.
    #[test]
    fn random_grids() {
        let mut seed = 7_u64;
        let mut random = move |limit: u64| {
            seed = seed * 48_271 % 2_147_483_647;
            seed % limit
        };
        for _ in 0..3_000 {
            let (rows, cols) = (1 + random(7) as usize, 1 + random(7) as usize);
            let rare = 2 + random(8);
            let grid: Vec<Vec<i32>> = (0..rows)
                .map(|_| (0..cols).map(|_| i32::from(random(rare) == 0)).collect())
                .collect();
            let mut ways = vec![vec![0_u128; cols + 1]; rows + 1];
            ways[0][1] = 1;
            for r in 0..rows {
                for c in 0..cols {
                    if grid[r][c] == 0 {
                        ways[r + 1][c + 1] = ways[r][c + 1] + ways[r + 1][c];
                    }
                }
            }
            for (name, solve) in SOLUTIONS {
                let got = solve(grid.clone()) as u128;
                assert_eq!(got, ways[rows][cols], "{name}: {grid:?}");
            }
        }
    }
}
