//! LeetCode 130: Surrounded Regions.
//! https://leetcode.com/problems/surrounded-regions/
//!
//! Tabla ima polja 'X' i 'O'. Svaka oblast povezanih 'O' (gore, dole,
//! levo, desno) koja nigde ne dodiruje ivicu table je opkoljena i postaje
//! 'X'. Tabla se menja na mestu.

// Potpis sa `&mut Vec` propisuje LeetCode, i kad bi isečak bio dovoljan.
#![allow(clippy::ptr_arg)]

pub mod border_bfs;
pub mod border_dfs;
pub mod repeated_sweeps;
pub mod union_find;

pub type Solver = fn(&mut Vec<Vec<char>>);

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("repeated_sweeps", repeated_sweeps::solve),
    ("border_dfs", border_dfs::solve),
    ("border_bfs", border_bfs::solve),
    ("union_find", union_find::solve),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn board(text: &str) -> Vec<Vec<char>> {
        text.split_whitespace()
            .map(|row| row.chars().collect())
            .collect()
    }

    fn check(input: &[Vec<char>], expected: &[Vec<char>]) {
        for (name, solve) in SOLUTIONS {
            let mut got = input.to_vec();
            solve(&mut got);
            assert_eq!(got, expected, "{name}: {input:?}");
        }
    }

    /// Nezavisan odgovor: za svako O ispitaj njegovu oblast posebno.
    fn slow(input: &[Vec<char>]) -> Vec<Vec<char>> {
        let (rows, cols) = (input.len(), input[0].len());
        let mut out = input.to_vec();
        for r in 0..rows {
            for c in 0..cols {
                if input[r][c] != 'O' {
                    continue;
                }
                let mut seen = vec![vec![false; cols]; rows];
                let mut todo = vec![(r, c)];
                seen[r][c] = true;
                let mut free = false;
                while let Some((a, b)) = todo.pop() {
                    free |= a == 0 || b == 0 || a == rows - 1 || b == cols - 1;
                    let mut go = |x: usize, y: usize| {
                        if input[x][y] == 'O' && !seen[x][y] {
                            seen[x][y] = true;
                            todo.push((x, y));
                        }
                    };
                    if a > 0 {
                        go(a - 1, b);
                    }
                    if b > 0 {
                        go(a, b - 1);
                    }
                    if a + 1 < rows {
                        go(a + 1, b);
                    }
                    if b + 1 < cols {
                        go(a, b + 1);
                    }
                }
                if !free {
                    out[r][c] = 'X';
                }
            }
        }
        out
    }

    #[test]
    fn leetcode_examples() {
        check(&board("XXXX XOOX XXOX XOXX"), &board("XXXX XXXX XXXX XOXX"));
        check(&board("X"), &board("X"));
    }

    #[test]
    fn small_boards_keep_everything() {
        check(&board("O"), &board("O"));
        check(&board("OOO"), &board("OOO"));
        check(&board("OO OO"), &board("OO OO"));
        check(&board("XOX OXO XOX"), &board("XOX OXO XOX"));
    }

    /// Dijagonala nije susedstvo: oblast kod ugla ivičnog O ipak pada.
    #[test]
    fn diagonal_does_not_connect() {
        check(
            &board("XXXXX XOOXX XXOXX XOXXX XOXXX"),
            &board("XXXXX XXXXX XXXXX XOXXX XOXXX"),
        );
    }

    /// Najveća tabla, sva od O, i zmija od ivice: duboka pretraga.
    #[test]
    fn largest_boards() {
        let all = vec![vec!['O'; 200]; 200];
        check(&all, &all);
        let mut snake = vec![vec!['X'; 200]; 200];
        for (r, row) in snake.iter_mut().enumerate().skip(1).take(198) {
            if r % 2 == 1 {
                row[1..199].fill('O');
            } else if r % 4 == 2 {
                row[198] = 'O';
            } else {
                row[1] = 'O';
            }
        }
        let mut open = snake.clone();
        open[1][0] = 'O';
        check(&open, &open);
        let mut closed = snake.clone();
        for row in closed.iter_mut() {
            row.fill('X');
        }
        check(&snake, &closed);
    }

    #[test]
    fn random_against_region_by_region() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |m: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state % m
        };
        for _ in 0..1_500 {
            let (rows, cols) = (1 + next(9) as usize, 1 + next(9) as usize);
            let share = 2 + next(7);
            let input: Vec<Vec<char>> = (0..rows)
                .map(|_| {
                    (0..cols)
                        .map(|_| if next(10) < share { 'O' } else { 'X' })
                        .collect()
                })
                .collect();
            check(&input, &slow(&input));
        }
    }
}
