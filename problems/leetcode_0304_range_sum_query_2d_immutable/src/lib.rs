//! LeetCode 304: Range Sum Query 2D - Immutable.
//! https://leetcode.com/problems/range-sum-query-2d-immutable/
//!
//! Napravi `NumMatrix(matrix)` sa `sum_region(row1, col1, row2, col2)`, koji
//! vraća zbir pravougaonika sa gornjim levim uglom (row1, col1) i donjim
//! desnim (row2, col2), oba uključena. Tabela ima do 200 × 200 brojeva
//! između -10^4 i 10^4, a poziva je najviše 10^4. Svaki mora da bude O(1).
//!
//! Ovo je zadatak sa klasom: svako rešenje je struktura `NumMatrix`, a
//! `SOLUTIONS` za svaku daje funkciju koja redom odgovori na sva pitanja.

pub mod corner_sums;
pub mod per_query;
pub mod row_prefix;

/// Pravougaonik kao [row1, col1, row2, col2].
pub type Query = [i32; 4];

/// Napravi strukturu nad tabelom i vrati odgovore na sva pitanja.
pub type Runner = fn(Vec<Vec<i32>>, &[Query]) -> Vec<i32>;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |matrix: Vec<Vec<i32>>, queries: &[Query]| {
            let matrix = $module::NumMatrix::new(matrix);
            let answer = |&[r1, c1, r2, c2]: &Query| matrix.sum_region(r1, c1, r2, c2);
            queries.iter().map(answer).collect()
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 3] = [
    ("per_query", runner!(per_query)),
    ("row_prefix", runner!(row_prefix)),
    ("corner_sums", runner!(corner_sums)),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Prost oblik: polje po polje, u i64.
    fn simple(matrix: &[Vec<i32>], [r1, c1, r2, c2]: Query) -> i32 {
        let mut sum = 0_i64;
        for r in r1..=r2 {
            for c in c1..=c2 {
                sum += i64::from(matrix[r as usize][c as usize]);
            }
        }
        i32::try_from(sum).expect("zbir staje u i32")
    }

    fn check(matrix: &[Vec<i32>], queries: &[Query]) {
        let expected: Vec<i32> = queries.iter().map(|&q| simple(matrix, q)).collect();
        for (name, run) in SOLUTIONS {
            let got = run(matrix.to_vec(), queries);
            assert_eq!(got, expected, "{name}: {matrix:?} {queries:?}");
        }
    }

    fn every_query(rows: usize, cols: usize) -> Vec<Query> {
        let mut out = Vec::new();
        for r1 in 0..rows as i32 {
            for c1 in 0..cols as i32 {
                for r2 in r1..rows as i32 {
                    out.extend((c1..cols as i32).map(|c2| [r1, c1, r2, c2]));
                }
            }
        }
        out
    }

    #[test]
    fn leetcode_example() {
        let matrix = vec![
            vec![3, 0, 1, 4, 2],
            vec![5, 6, 3, 2, 1],
            vec![1, 2, 0, 1, 5],
            vec![4, 1, 0, 1, 7],
            vec![1, 0, 3, 0, 5],
        ];
        let queries = [[2, 1, 4, 3], [1, 1, 2, 2], [1, 2, 2, 4]];
        for (name, run) in SOLUTIONS {
            assert_eq!(run(matrix.clone(), &queries), [8, 11, 12], "{name}");
        }
        check(&matrix, &every_query(5, 5));
    }

    #[test]
    fn borders() {
        check(&[vec![-4]], &[[0, 0, 0, 0]]);
        check(&[vec![-4]], &[]);
        check(&[vec![1, 2, 3, 4]], &every_query(1, 4));
        check(&[vec![1], vec![2], vec![3]], &every_query(3, 1));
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
            let (rows, cols) = (1 + below(6) as usize, 1 + below(6) as usize);
            let top = [2, 50, 10_000][below(3) as usize];
            let mut row = || -> Vec<i32> {
                (0..cols)
                    .map(|_| below(2 * top + 1) as i32 - top as i32)
                    .collect()
            };
            let matrix: Vec<Vec<i32>> = (0..rows).map(|_| row()).collect();
            check(&matrix, &every_query(rows, cols));
        }
    }

    /// Najveća tabela i najveće vrednosti: zbir 400 miliona staje u i32.
    #[test]
    fn largest() {
        for value in [10_000, -10_000] {
            let matrix = vec![vec![value; 200]; 200];
            let mut queries = vec![[0, 0, 199, 199], [199, 199, 199, 199]];
            queries.extend((0..200).map(|i| [i / 2, i / 3, i, 199]));
            assert_eq!(simple(&matrix, queries[0]), 40_000 * value);
            check(&matrix, &queries);
        }
    }

    /// Broj sa stranice: koliko različitih pravougaonika ima tabela.
    #[test]
    fn number_of_rectangles() {
        assert_eq!(every_query(3, 4).len(), 3 * 4 / 2 * (4 * 5 / 2));
        assert_eq!((200_u64 * 201 / 2).pow(2), 404_010_000);
    }
}
