//! LeetCode 51: N-Queens.
//! https://leetcode.com/problems/n-queens/
//!
//! Svi rasporedi n dama na tabli n × n u kojima se nijedne dve ne gledaju.

pub mod all_orders;
pub mod bitmask;
pub mod marks;
pub mod mirror;
pub mod scan_board;

pub type Solver = fn(i32) -> Vec<Vec<String>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 5] = [
    ("all_orders", all_orders::solve_n_queens),
    ("scan_board", scan_board::solve_n_queens),
    ("marks", marks::solve_n_queens),
    ("bitmask", bitmask::solve_n_queens),
    ("mirror", mirror::solve_n_queens),
];

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn leetcode_examples() {
        for (name, solve) in SOLUTIONS {
            let mut got = solve(4);
            got.sort_unstable(); // redosled tabli nije propisan
            let left = ["..Q.", "Q...", "...Q", ".Q.."];
            let right = [".Q..", "...Q", "Q...", "..Q."];
            assert_eq!(got, [left, right], "{name}");
            assert_eq!(solve(1), [["Q"]], "{name}");
        }
    }

    #[test]
    fn impossible_sizes() {
        for (name, solve) in SOLUTIONS {
            assert!(solve(2).is_empty(), "{name}");
            assert!(solve(3).is_empty(), "{name}");
        }
    }

    /// Dame se ne gledaju ako su im svi brojevi linija različiti.
    fn is_valid(board: &[String], n: usize) -> bool {
        let mut lines = std::collections::HashSet::new();
        board.len() == n
            && board.iter().enumerate().all(|(row, line)| {
                let col = line.find('Q').expect("red bez dame");
                line.len() == n
                    && line.matches('Q').count() == 1
                    && line.matches('.').count() == n - 1
                    && lines.insert(("kolona", col))
                    && lines.insert(("pada", row + n - col))
                    && lines.insert(("raste", row + col))
            })
    }

    /// Koliko ih treba biti je poznat niz; uz to su sve različite i ispravne.
    #[test]
    fn every_allowed_size() {
        for (n, count) in (1..).zip([1, 0, 0, 2, 10, 4, 40, 92, 352]) {
            for (name, solve) in SOLUTIONS {
                let mut got = solve(n);
                assert_eq!(got.len(), count, "{name}: n = {n}");
                assert!(
                    got.iter().all(|b| is_valid(b, n as usize)),
                    "{name}: n = {n}"
                );
                got.sort_unstable();
                assert!(got.windows(2).all(|w| w[0] != w[1]), "{name}: n = {n}");
            }
        }
    }
}
