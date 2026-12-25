//! LeetCode 311: Sparse Matrix Multiplication.
//! https://leetcode.com/problems/sparse-matrix-multiplication/
//!
//! Pomnoži dve tabele (matrice) u kojima su skoro sva polja nule. Prva je
//! m × k, druga k × n, sve tri mere su od 1 do 100, a brojevi od -100 do 100.

pub mod by_definition;
pub mod compressed_rows;
pub mod skip_zeros;

pub type Table = Vec<Vec<i32>>;
pub type Solution = fn(Table, Table) -> Table;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("by_definition", by_definition::multiply),
    ("skip_zeros", skip_zeros::multiply),
    ("compressed_rows", compressed_rows::multiply),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(a: &Table, b: &Table, expected: &Table) {
        for (name, solve) in SOLUTIONS {
            let got = solve(a.clone(), b.clone());
            assert_eq!(&got, expected, "{name}: {a:?} {b:?}");
        }
    }

    /// Uzor: tri petlje po indeksima, u i64.
    fn expected(a: &Table, b: &Table) -> Table {
        let mut out = vec![vec![0; b[0].len()]; a.len()];
        for i in 0..a.len() {
            for j in 0..b[0].len() {
                let sum: i64 = (0..b.len())
                    .map(|k| i64::from(a[i][k]) * i64::from(b[k][j]))
                    .sum();
                out[i][j] = i32::try_from(sum).unwrap();
            }
        }
        out
    }

    fn table(rows: &[&[i32]]) -> Table {
        rows.iter().map(|r| r.to_vec()).collect()
    }

    #[test]
    fn leetcode_examples() {
        check(
            &table(&[&[1, 0, 0], &[-1, 0, 3]]),
            &table(&[&[7, 0, 0], &[0, 0, 0], &[0, 0, 1]]),
            &table(&[&[7, 0, 0], &[-7, 0, 3]]),
        );
        check(&table(&[&[0]]), &table(&[&[0]]), &table(&[&[0]]));
    }

    #[test]
    fn shapes() {
        // red puta kolona je jedan broj, a kolona puta red cela tabela
        let (row, col) = (table(&[&[1, 2, 3]]), table(&[&[4], &[5], &[6]]));
        check(&row, &col, &table(&[&[32]]));
        check(
            &col,
            &row,
            &table(&[&[4, 8, 12], &[5, 10, 15], &[6, 12, 18]]),
        );
        // zbir se poništi: nula iz brojeva koji nisu nule
        let (a, b) = (table(&[&[2, 3]]), table(&[&[3], &[-2]]));
        check(&a, &b, &table(&[&[0]]));
    }

    #[test]
    fn largest_values() {
        let (a, b) = (vec![vec![100; 100]; 100], vec![vec![-100; 100]; 100]);
        check(&a, &b, &vec![vec![-1_000_000; 100]; 100]);
        let empty = vec![vec![0; 100]; 100];
        check(&a, &empty, &empty);
        check(&empty, &b, &empty);
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        };
        for round in 0..4_000 {
            let top = if round % 100 == 0 { 100 } else { 8 };
            let (m, k, n) = (1 + below(top), 1 + below(top), 1 + below(top));
            let percent = [3, 20, 60, 100][round % 4];
            let mut fill = |rows: usize, cols: usize| -> Table {
                let mut one = || {
                    if below(100) < percent {
                        below(201) as i32 - 100
                    } else {
                        0
                    }
                };
                (0..rows)
                    .map(|_| (0..cols).map(|_| one()).collect())
                    .collect()
            };
            let (a, b) = (fill(m, k), fill(k, n));
            check(&a, &b, &expected(&a, &b));
        }
    }
}
