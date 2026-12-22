//! LeetCode 174: Dungeon Game.
//! https://leetcode.com/problems/dungeon-game/
//!
//! Vitez ide od gornjeg levog do donjeg desnog polja, samo udesno i nadole.
//! Svako polje promeni zdravlje za svoju vrednost, i na ulasku i posle svakog
//! polja zdravlje mora da bude bar 1. Vrati najmanje početno zdravlje.
//! Redova i kolona je od 1 do 200, vrednosti su od −1000 do 1000.

pub mod backward;
pub mod halving;
pub mod pareto_forward;

pub type Solver = fn(Vec<Vec<i32>>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("pareto_forward", pareto_forward::calculate_minimum_hp),
    ("halving", halving::calculate_minimum_hp),
    ("backward", backward::calculate_minimum_hp),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(dungeon: &[Vec<i32>], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(dungeon.to_vec()), expected, "{name}: {dungeon:?}");
        }
    }

    /// Očigledno tačan uzor: prođe svaki put i zapamti najnižu tačku.
    fn reference(dungeon: &[Vec<i32>]) -> i32 {
        fn walk(d: &[Vec<i32>], r: usize, c: usize, sum: i32, low: i32) -> i32 {
            let sum = sum + d[r][c];
            let low = low.min(sum);
            let down = (r + 1 < d.len()).then(|| walk(d, r + 1, c, sum, low));
            let right = (c + 1 < d[0].len()).then(|| walk(d, r, c + 1, sum, low));
            down.max(right).unwrap_or(low)
        }
        1 - walk(dungeon, 0, 0, 0, 0)
    }

    /// Unapred sa samo jednim parom po polju, onim sa najvećim ključem.
    fn one_pair<K: Ord>(dungeon: &[Vec<i32>], key: fn(&(i32, i32)) -> K) -> i32 {
        let (rows, cols) = (dungeon.len(), dungeon[0].len());
        let mut best = vec![vec![(0, 0); cols]; rows];
        for r in 0..rows {
            for c in 0..cols {
                let up = (r > 0).then(|| best[r - 1][c]);
                let left = (c > 0).then(|| best[r][c - 1]);
                let from = up.into_iter().chain(left).max_by_key(key);
                let (sum, low) = from.unwrap_or((0, 0));
                let sum = sum + dungeon[r][c];
                best[r][c] = (sum, low.min(sum));
            }
        }
        1 - best[rows - 1][cols - 1].1
    }

    #[test]
    fn leetcode_examples() {
        check(&[vec![-2, -3, 3], vec![-5, -10, 1], vec![10, 30, -5]], 7);
        check(&[vec![0]], 1);
    }

    #[test]
    fn one_number_per_cell_is_not_enough() {
        // Početni primer sa stranice: i „čuvaj najveći zbir“ i „čuvaj
        // najvišu najnižu tačku“ daju previše.
        let dungeon = [vec![4, 1, -8, 3], vec![1, -5, -2, 8], vec![3, -2, -6, -7]];
        check(&dungeon, 3);
        assert_eq!(one_pair(&dungeon, |&(sum, low)| (sum, low)), 4);
        assert_eq!(one_pair(&dungeon, |&(sum, low)| (low, sum)), 8);
    }

    #[test]
    fn edges() {
        check(&[vec![100]], 1);
        check(&[vec![-200]], 201);
        check(&[vec![-3, 5]], 4);
        check(&[vec![5, -3]], 1);
        check(&[vec![-1], vec![-2], vec![-3]], 7);
        // Kugla posle gubitka ne pomaže: pre nje treba preživeti.
        check(&[vec![-1000, 1000], vec![1000, -1000]], 1001);
    }

    #[test]
    fn largest_input() {
        // Najduži put ima 399 polja, pa je najveći mogući odgovor 399.001.
        check(&vec![vec![-1000; 200]; 200], 399_001);
        check(&vec![vec![1000; 200]; 200], 1);
        check(&[vec![-1000; 200]], 200_001);
    }

    #[test]
    fn random_grids() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = move |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..5_000 {
            let (rows, cols) = (1 + next(6), 1 + next(6));
            let top = [2, 10, 1000][next(3) as usize];
            let dungeon: Vec<Vec<i32>> = (0..rows)
                .map(|_| {
                    (0..cols)
                        .map(|_| next(2 * top + 1) as i32 - top as i32)
                        .collect()
                })
                .collect();
            check(&dungeon, reference(&dungeon));
        }
    }
}
