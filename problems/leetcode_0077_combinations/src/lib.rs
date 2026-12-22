//! LeetCode 77: Combinations.
//! https://leetcode.com/problems/combinations/
//!
//! Sve kombinacije od k brojeva izabranih između 1 i n.

pub mod all_masks;
pub mod backtracking;
pub mod gosper;
pub mod next_combination;

pub type Solver = fn(i32, i32) -> Vec<Vec<i32>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("all_masks", all_masks::combine),
    ("backtracking", backtracking::combine),
    ("gosper", gosper::combine),
    ("next_combination", next_combination::combine),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Redosled kombinacija nije propisan, pa se porede sortirane.
    fn sorted(solve: Solver, n: i32, k: i32) -> Vec<Vec<i32>> {
        let mut lists = solve(n, k);
        lists.sort_unstable();
        lists
    }

    fn check(n: i32, k: i32, expected: &[&[i32]]) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(sorted(solve, n, k), expected, "{name}: {n} {k}");
        }
    }

    #[test]
    fn leetcode_examples() {
        let pairs: &[&[i32]] = &[&[1, 2], &[1, 3], &[1, 4], &[2, 3], &[2, 4], &[3, 4]];
        check(4, 2, pairs);
        check(1, 1, &[&[1]]);
    }

    #[test]
    fn one_or_all() {
        check(4, 1, &[&[1], &[2], &[3], &[4]]);
        check(4, 4, &[&[1, 2, 3, 4]]);
        check(3, 2, &[&[1, 2], &[1, 3], &[2, 3]]);
    }

    /// Najduža moguća kombinacija i najviše bitova u maski.
    #[test]
    fn whole_range() {
        for (name, solve) in SOLUTIONS {
            let all: Vec<i32> = (1..=20).collect();
            assert_eq!(solve(20, 20), [all], "{name}");
            assert_eq!(solve(20, 1).len(), 20, "{name}");
            assert_eq!(solve(20, 19).len(), 20, "{name}");
        }
    }

    /// Za sve dozvoljene n i k: broj je „n nad k“, svaka je rastuća i u
    /// opsegu, i nijedna se ne ponavlja. To zajedno znači da su tu sve.
    #[test]
    fn every_input() {
        // Paskalov trougao, nezavisno od formule iz rešenja.
        let mut row = vec![1_usize];
        for n in 1..=20 {
            let mut next = vec![1; n as usize + 1];
            for k in 1..n as usize {
                next[k] = row[k - 1] + row[k];
            }
            row = next;
            for k in 1..=n {
                for (name, solve) in SOLUTIONS {
                    let what = format!("{name}: {n} {k}");
                    let got = sorted(solve, n, k);
                    assert_eq!(got.len(), row[k as usize], "{what}");
                    assert!(got.windows(2).all(|w| w[0] < w[1]), "{what}");
                    for combo in &got {
                        assert_eq!(combo.len(), k as usize, "{what}");
                        assert!(combo.is_sorted_by(|a, b| a < b), "{what}");
                        assert!(combo[0] >= 1, "{what}");
                        assert!(combo[combo.len() - 1] <= n, "{what}");
                    }
                }
            }
        }
    }
}
