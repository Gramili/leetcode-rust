//! LeetCode 118: Pascal's Triangle.
//! https://leetcode.com/problems/pascals-triangle/
//!
//! Prvih `num_rows` redova Paskalovog trougla.

pub mod along_row;
pub mod brute_force;
pub mod each_cell;
pub mod from_previous;

pub type Solver = fn(i32) -> Vec<Vec<i32>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::generate),
    ("each_cell", each_cell::generate),
    ("along_row", along_row::generate),
    ("from_previous", from_previous::generate),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Gruba sila za 30 redova pravi preko dve milijarde poziva.
    fn solvers(rows: i32) -> impl Iterator<Item = (&'static str, Solver)> {
        SOLUTIONS
            .into_iter()
            .filter(move |(name, _)| *name != "brute_force" || rows <= 16)
    }

    fn check(rows: i32, expected: &[Vec<i32>]) {
        for (name, solve) in solvers(rows) {
            assert_eq!(solve(rows), expected, "{name}: {rows}");
        }
    }

    #[test]
    fn leetcode_examples() {
        let five = [
            vec![1],
            vec![1, 1],
            vec![1, 2, 1],
            vec![1, 3, 3, 1],
            vec![1, 4, 6, 4, 1],
        ];
        check(5, &five);
        check(1, &[vec![1]]);
    }

    #[test]
    fn only_edges() {
        check(2, &[vec![1], vec![1, 1]]);
    }

    /// Najveći ulaz. Testovi se prevode sa proverom prelivanja, pa bi svaki
    /// međurezultat preko i32 ovde prekinuo program.
    #[test]
    fn thirty_rows() {
        for (name, solve) in solvers(30) {
            let rows = solve(30);
            assert_eq!(rows.len(), 30, "{name}");
            assert_eq!(rows[29][14], 77_558_760, "{name}");
            assert_eq!(rows[29][15], 77_558_760, "{name}");
            assert_eq!(rows[29][28], 29, "{name}");
        }
    }

    /// Ovih 30 redova je skoro granica: već u redu sa indeksom 30 proizvod
    /// pre deljenja ne staje u i32, iako rezultat staje.
    #[test]
    fn product_fits_only_up_to_the_limit() {
        let largest = |n: i64| {
            let mut value = 1_i64;
            (1..=n).fold(0, |top, k| {
                let product = value * (n - k + 1);
                value = product / k;
                top.max(product)
            })
        };
        assert_eq!(largest(29), 1_163_381_400);
        assert!(largest(30) > i64::from(i32::MAX));
    }

    /// Svi dozvoljeni ulazi, prema faktorijelima računatim u u128.
    #[test]
    fn every_allowed_input() {
        let factorial = |n: u128| (1..=n).product::<u128>();
        for count in 1..=30 {
            let expected: Vec<Vec<i32>> = (0..count)
                .map(|n| {
                    (0..=n)
                        .map(|k| (factorial(n) / factorial(k) / factorial(n - k)) as i32)
                        .collect()
                })
                .collect();
            check(count as i32, &expected);
        }
    }

    /// Osobine koje ne zavise od načina računanja: zbir reda i ogledalo.
    #[test]
    fn row_sums_and_mirror() {
        for (name, solve) in solvers(30) {
            for (n, row) in solve(30).into_iter().enumerate() {
                assert_eq!(row.iter().sum::<i32>(), 1 << n, "{name}: red {n}");
                assert!(row.iter().eq(row.iter().rev()), "{name}: red {n}");
            }
        }
    }
}
