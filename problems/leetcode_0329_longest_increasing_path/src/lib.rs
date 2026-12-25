//! LeetCode 329: Longest Increasing Path in a Matrix.
//! https://leetcode.com/problems/longest-increasing-path-in-a-matrix/
//!
//! U tabeli celih brojeva nađi dužinu najdužeg puta po kom brojevi strogo
//! rastu. Ide se gore, dole, levo i desno. Tabela je od 1 x 1 do 200 x 200,
//! a brojevi od 0 do 2^31 - 1.

pub mod by_value;
pub mod every_path;
pub mod memo;
pub mod peel_layers;

pub type Solver = fn(Vec<Vec<i32>>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("every_path", every_path::longest_increasing_path),
    ("memo", memo::longest_increasing_path),
    ("by_value", by_value::longest_increasing_path),
    ("peel_layers", peel_layers::longest_increasing_path),
];

/// Zmija: brojevi rastu duž jednog puta kroz celu tabelu, prvom kolonom
/// dole, drugom gore, i tako dalje. Najduži put prolazi kroz sva polja.
///
/// Kolone, a ne redovi, jer `memo` pita prvo gore i dole. Zato ide pravo duž
/// zmije, i dubina rekurzije je najveća moguća.
pub fn snake(rows: usize, cols: usize) -> Vec<Vec<i32>> {
    let value = |r: usize, c: usize| c * rows + if c.is_multiple_of(2) { r } else { rows - 1 - r };
    let row = |r| (0..cols).map(|c| value(r, c) as i32).collect();
    (0..rows).map(row).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn check(matrix: &[Vec<i32>], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(matrix.to_vec()), expected, "{name}: {matrix:?}");
        }
    }

    /// Prosto i nezavisno: dužine se popravljaju prolazima kroz tabelu dok
    /// se nešto menja.
    fn reference(matrix: &[Vec<i32>]) -> i32 {
        let (rows, cols) = (matrix.len(), matrix[0].len());
        let mut length = vec![vec![1; cols]; rows];
        loop {
            let mut changed = false;
            for r in 0..rows {
                for c in 0..cols {
                    for (y, x) in (0..rows).flat_map(|y| (0..cols).map(move |x| (y, x))) {
                        let near = y.abs_diff(r) + x.abs_diff(c) == 1;
                        if near && matrix[y][x] < matrix[r][c] && length[y][x] >= length[r][c] {
                            length[r][c] = length[y][x] + 1;
                            changed = true;
                        }
                    }
                }
            }
            if !changed {
                return length.into_iter().flatten().max().unwrap();
            }
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[vec![9, 9, 4], vec![6, 6, 8], vec![2, 1, 1]], 4);
        check(&[vec![3, 4, 5], vec![3, 2, 6], vec![2, 2, 1]], 4);
        check(&[vec![1]], 1);
    }

    #[test]
    fn borders() {
        check(&[vec![0]], 1);
        check(&[vec![7; 5], vec![7; 5]], 1);
        check(&[vec![1, 2, 3, 4]], 4);
        check(&[vec![4], vec![3], vec![2], vec![1]], 4);
        check(&[vec![1, 2, 2, 3]], 2);
        check(&[vec![i32::MAX, 0], vec![0, i32::MAX]], 2);
        // Dijagonala nije korak.
        check(&[vec![1, 9], vec![9, 2]], 2);
        assert_eq!(snake(3, 3), [[0, 5, 6], [1, 4, 7], [2, 3, 8]]);
        check(&snake(4, 5), 20);
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..3_000 {
            let (rows, cols) = (1 + below(6), 1 + below(6));
            // Malo različitih brojeva daje mnogo jednakih suseda.
            let top = [2, 4, 10, 100, 1 << 31][below(5) as usize];
            let matrix: Vec<Vec<i32>> = (0..rows)
                .map(|_| (0..cols).map(|_| below(top) as i32).collect())
                .collect();
            check(&matrix, reference(&matrix));
        }
    }

    /// Najveća tabela. Pamćenje na zmiji ide 40.000 poziva u dubinu, pa
    /// test ima svoju nit sa 256 MB za stack.
    #[test]
    fn largest() {
        std::thread::Builder::new()
            .stack_size(256 << 20)
            .spawn(|| {
                let fast = |m: &Vec<Vec<i32>>| {
                    let all: Vec<i32> = SOLUTIONS[1..].iter().map(|s| (s.1)(m.clone())).collect();
                    assert!(all.iter().all(|&x| x == all[0]), "{all:?}");
                    all[0]
                };
                assert_eq!(fast(&snake(200, 200)), 40_000);
                let back: Vec<Vec<i32>> = snake(200, 200).into_iter().rev().collect();
                assert_eq!(fast(&back), 40_000);
                let slope = |r: i32| (0..200).map(|c| r + c).collect();
                assert_eq!(fast(&(0..200).map(slope).collect()), 399);
                assert_eq!(fast(&vec![vec![5; 200]; 200]), 1);
                let mixed = |r: i32| {
                    (0..200)
                        .map(|c| (r * 7_919 + c * 104_729) % 1_009)
                        .collect()
                };
                fast(&(0..200).map(mixed).collect());
            })
            .unwrap()
            .join()
            .unwrap();
    }

    /// Rešenja bez rekurzije završe i na stack-u od 64 KB.
    #[test]
    fn small_stack() {
        for solve in [
            by_value::longest_increasing_path as Solver,
            peel_layers::longest_increasing_path,
        ] {
            let thread = std::thread::Builder::new().stack_size(64 << 10);
            let work = move || solve(snake(200, 200));
            assert_eq!(thread.spawn(work).unwrap().join().unwrap(), 40_000);
        }
    }
}
