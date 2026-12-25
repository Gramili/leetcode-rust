//! LeetCode 296: Best Meeting Point.
//! https://leetcode.com/problems/best-meeting-point/
//!
//! Tabela m × n (do 200 × 200) ima jedinice, kuće prijatelja, i nule. Nađi
//! najmanji mogući zbir puteva do zajedničkog mesta susreta, kad se ide gore,
//! dole, levo i desno. Sastati se može na bilo kom polju, i na tuđoj kući.
//! Kuća ima bar dve.

pub mod crossings;
pub mod every_cell;
pub mod medians;

pub type Solution = fn(Vec<Vec<i32>>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("every_cell", every_cell::min_total_distance),
    ("medians", medians::min_total_distance),
    ("crossings", crossings::min_total_distance),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::VecDeque;

    /// Prost oblik, bez formule za put: iz svake kuće se obiđe cela tabela, i
    /// na svako polje se dodaju pređeni koraci.
    fn simple(grid: &[Vec<i32>]) -> i32 {
        let (m, n) = (grid.len(), grid[0].len());
        let mut total = vec![0; m * n];
        for start in (0..m * n).filter(|&p| grid[p / n][p % n] == 1) {
            let mut steps = vec![-1; m * n];
            steps[start] = 0;
            let mut queue = VecDeque::from([start]);
            while let Some(p) = queue.pop_front() {
                total[p] += steps[p];
                let (r, c) = (p / n, p % n);
                let around = [
                    (r > 0).then(|| p - n),
                    (r + 1 < m).then(|| p + n),
                    (c > 0).then(|| p - 1),
                    (c + 1 < n).then(|| p + 1),
                ];
                for q in around.into_iter().flatten() {
                    if steps[q] < 0 {
                        steps[q] = steps[p] + 1;
                        queue.push_back(q);
                    }
                }
            }
        }
        *total.iter().min().unwrap()
    }

    fn check(grid: &[Vec<i32>], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(grid.to_vec()), expected, "{name}: {grid:?}");
        }
    }

    fn generator() -> impl FnMut(usize) -> usize {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        }
    }

    #[test]
    fn leetcode_examples() {
        let grid = [
            vec![1, 0, 0, 0, 1],
            vec![0, 0, 0, 0, 0],
            vec![0, 0, 1, 0, 0],
        ];
        assert_eq!(simple(&grid), 6);
        check(&grid, 6);
        check(&[vec![1, 1]], 1);
    }

    #[test]
    fn small_and_borders() {
        check(&[vec![1], vec![1]], 1);
        check(&[vec![1, 0, 0, 0, 1]], 4);
        check(&[vec![1, 1], vec![1, 1]], 4);
        // Kolone 0, 1, 2 i 7: prosek je 2,5, a najbolje je u koloni 1 ili 2.
        check(&[vec![1, 1, 1, 0, 0, 0, 0, 1]], 8);
        check(&[vec![1, 0], vec![0, 0], vec![0, 1]], 3);
    }

    /// Sve tabele do 3 × 4 sa bar dve kuće.
    #[test]
    fn every_small_grid() {
        for (m, n) in [(1, 6), (6, 1), (2, 3), (3, 3), (3, 4), (4, 3)] {
            for bits in 0..1_u32 << (m * n) {
                if bits.count_ones() < 2 {
                    continue;
                }
                let cell = |r: usize, c: usize| (bits >> (r * n + c) & 1) as i32;
                let grid: Vec<Vec<i32>> = (0..m)
                    .map(|r| (0..n).map(|c| cell(r, c)).collect())
                    .collect();
                check(&grid, simple(&grid));
            }
        }
    }

    #[test]
    fn random() {
        let mut below = generator();
        for _ in 0..2_000 {
            let (m, n) = (1 + below(9), 2 + below(9));
            let rare = 1 + below(12);
            let mut grid: Vec<Vec<i32>> = (0..m)
                .map(|_| (0..n).map(|_| i32::from(below(rare) == 0)).collect())
                .collect();
            grid[0][0] = 1;
            grid[m - 1][n - 1] = 1;
            check(&grid, simple(&grid));
        }
    }

    /// 200 × 200. Kad su sve kuće, zbir je 200 · (0 + 1 + ...) po svakoj osi.
    #[test]
    fn largest() {
        let full = vec![vec![1; 200]; 200];
        let axis: i32 = (0..200).map(|x: i32| (x - 100).abs()).sum();
        assert_eq!(medians::min_total_distance(full.clone()), 2 * 200 * axis);
        assert_eq!(crossings::min_total_distance(full), 2 * 200 * axis);

        let mut corners = vec![vec![0; 200]; 200];
        corners[0][0] = 1;
        corners[199][199] = 1;
        check(&corners, 398);
        corners[0][199] = 1;
        corners[199][0] = 1;
        check(&corners, 796);

        let mut below = generator();
        for (r, c) in (0..60)
            .map(|_| (below(200), below(200)))
            .collect::<Vec<_>>()
        {
            corners[r][c] = 1;
        }
        let answer = simple(&corners);
        check(&corners, answer);
    }
}
