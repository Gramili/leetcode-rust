//! LeetCode 310: Minimum Height Trees.
//! https://leetcode.com/problems/minimum-height-trees/
//!
//! Dato je stablo: n čvorova od 0 do n - 1 i n - 1 neusmerena veza. Bilo
//! koji čvor sme da bude koren. Visina je broj veza do najdaljeg lista.
//! Vrati sve korene za koje je visina najmanja, bilo kojim redom.
//! n je od 1 do 2 · 10^4.

pub mod every_root;
pub mod longest_path;
pub mod peel_layers;
pub mod reroot;

pub type Solver = fn(i32, Vec<Vec<i32>>) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("every_root", every_root::find_min_height_trees),
    ("longest_path", longest_path::find_min_height_trees),
    ("reroot", reroot::find_min_height_trees),
    ("peel_layers", peel_layers::find_min_height_trees),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Redosled je slobodan, pa se porede uređeni odgovori.
    fn run(solve: Solver, n: usize, edges: &[(usize, usize)]) -> Vec<i32> {
        let edges = edges.iter().map(|&(a, b)| vec![a as i32, b as i32]);
        let mut answer = solve(n as i32, edges.collect());
        answer.sort_unstable();
        answer
    }

    fn check(n: usize, edges: &[(usize, usize)], expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(run(solve, n, edges), expected, "{name}: {n} {edges:?}");
        }
    }

    /// Rastojanja između svih parova (Floyd-Warshall), pa najmanja od
    /// najvećih po redu.
    fn reference(n: usize, edges: &[(usize, usize)]) -> Vec<i32> {
        let mut far = vec![vec![n; n]; n];
        for (v, row) in far.iter_mut().enumerate() {
            row[v] = 0;
        }
        for &(a, b) in edges {
            (far[a][b], far[b][a]) = (1, 1);
        }
        for k in 0..n {
            for a in 0..n {
                for b in 0..n {
                    far[a][b] = far[a][b].min(far[a][k] + far[k][b]);
                }
            }
        }
        let height = |v: usize| *far[v].iter().max().unwrap();
        let best = (0..n).map(height).min().unwrap();
        (0..n)
            .filter(|&v| height(v) == best)
            .map(|v| v as i32)
            .collect()
    }

    #[test]
    fn leetcode_examples() {
        check(4, &[(1, 0), (1, 2), (1, 3)], &[1]);
        check(6, &[(3, 0), (3, 1), (3, 2), (3, 4), (5, 4)], &[3, 4]);
    }

    #[test]
    fn small_and_tricky() {
        check(1, &[], &[0]);
        check(2, &[(0, 1)], &[0, 1]);
        check(3, &[(0, 1), (0, 2)], &[0]);
        check(4, &[(0, 1), (1, 2), (2, 3)], &[1, 2]);
        // Najviše suseda ima 1, a sredina je na lancu (primer sa stranice).
        let edges = [(1, 0), (1, 2), (1, 3), (1, 4), (4, 5), (5, 6), (6, 7)];
        check(8, &edges, &[4, 5]);
    }

    #[test]
    fn largest() {
        let n = 20_000;
        let fast = |edges: &[(usize, usize)], expected: &[i32]| {
            for (name, solve) in &SOLUTIONS[1..] {
                assert_eq!(run(*solve, n, edges), expected, "{name}");
            }
        };
        let chain: Vec<_> = (1..n).map(|v| (v - 1, v)).collect();
        fast(&chain, &[9_999, 10_000]);
        let star: Vec<_> = (0..n - 1).map(|v| (n - 1, v)).collect();
        fast(&star, &[n as i32 - 1]);
        // Lanac od 10.001 čvora i 9.999 listova na njegovom početku.
        let broom: Vec<_> = (1..n)
            .map(|v| (if v <= 10_000 { v - 1 } else { 0 }, v))
            .collect();
        fast(&broom, &[4_999, 5_000][..]);
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for round in 0..6_000 {
            let n = 1 + below(12);
            let mut names: Vec<usize> = (0..n).collect();
            for i in (1..n).rev() {
                names.swap(i, below(i + 1));
            }
            // Čas razgranata stabla, čas skoro lanci.
            let edges: Vec<_> = (1..n)
                .map(|v| {
                    let up = if round % 2 == 0 {
                        below(v)
                    } else {
                        v - 1 - below(v.min(2))
                    };
                    if below(2) == 0 {
                        (names[v], names[up])
                    } else {
                        (names[up], names[v])
                    }
                })
                .collect();
            check(n, &edges, &reference(n, &edges));
        }
    }
}
