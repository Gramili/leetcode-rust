//! LeetCode 464: Can I Win.
//! https://leetcode.com/problems/can-i-win/
//!
//! Dva igrača naizmenično uzimaju brojeve od 1 do n, svaki broj najviše
//! jednom, i dodaju ih na zajednički zbir. Pobeđuje onaj ko prvi dostigne
//! ili pređe cilj. Ovde je n od 1 do 20, a cilj od 0 do 300.

pub mod backtracking;
pub mod memo;
pub mod packed_table;

pub type Solution = fn(i32, i32) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("backtracking", backtracking::can_i_win),
    ("memo", memo::can_i_win),
    ("packed_table", packed_table::can_i_win),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashMap;

    fn check(n: i32, total: i32, expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(n, total), expected, "{name}: {n}, {total}");
        }
    }

    /// Prost oblik bez bitova: spisak slobodnih brojeva je ključ mape.
    fn simple(free: Vec<i32>, left: i32, known: &mut HashMap<Vec<i32>, bool>) -> bool {
        if left <= 0 {
            return false; // protivnik je upravo stigao do cilja
        }
        if let Some(&answer) = known.get(&free) {
            return answer;
        }
        let answer = (0..free.len()).any(|i| {
            let mut rest = free.clone();
            let pick = rest.remove(i);
            !simple(rest, left - pick, known)
        });
        known.insert(free, answer);
        answer
    }

    fn expected(n: i32, total: i32) -> bool {
        let enough = n * (n + 1) / 2 >= total;
        total <= 0 || enough && simple((1..=n).collect(), total, &mut HashMap::new())
    }

    #[test]
    fn leetcode_examples() {
        check(10, 11, false);
        check(10, 0, true);
        check(10, 1, true);
    }

    #[test]
    fn edges() {
        check(1, 0, true);
        check(1, 1, true);
        check(1, 2, false); // broj 1 je sve što postoji
        check(5, -3, true); // van granica zadatka, ali isti dogovor
        check(5, 5, true); // jedan potez
        check(5, 6, false); // šta god prvi uzme, drugi dopuni do 6
        check(5, 15, true); // moraju da odu svi, a poslednji uzima prvi
        check(4, 10, false); // isto, ali poslednji uzima drugi
        check(5, 16, false); // cilj je nedostižan: ne pobeđuje niko
    }

    /// Svi ciljevi za male n, i malo preko zbira svih brojeva.
    #[test]
    fn every_total() {
        for n in 1..=8 {
            for total in 0..=n * (n + 1) / 2 + 2 {
                check(n, total, expected(n, total));
            }
        }
    }

    /// Gubitnički ciljevi za n = 10, izračunati prostim oblikom.
    #[test]
    fn losing_totals_for_ten() {
        let losing: Vec<i32> = (0..=55).filter(|t| !expected(10, *t)).collect();
        assert_eq!(
            losing,
            [
                11, 22, 27, 33, 37, 40, 42, 44, 48, 49, 50, 51, 52, 53, 54, 55
            ]
        );
        for total in 0..=55 {
            let answer = !losing.contains(&total);
            assert_eq!(memo::can_i_win(10, total), answer, "{total}");
            assert_eq!(packed_table::can_i_win(10, total), answer, "{total}");
        }
    }

    /// n + 1 uvek gubi, a kad treba uzeti baš sve, odlučuje parnost n.
    #[test]
    fn known_patterns() {
        for n in 1..=16 {
            let sum = n * (n + 1) / 2;
            for solve in [memo::can_i_win, packed_table::can_i_win] {
                assert!((1..=n).all(|total| solve(n, total)));
                assert!(n == 1 || !solve(n, n + 1));
                assert_eq!(solve(n, sum), n % 2 == 1);
                assert!(!solve(n, sum + 1));
            }
        }
    }

    /// Svi ciljevi od 9 do 14 brojeva, a za 20 po neki iz celog opsega.
    #[test]
    fn largest() {
        for n in 9..=14 {
            for total in 0..=n * (n + 1) / 2 + 1 {
                let answer = memo::can_i_win(n, total);
                assert_eq!(packed_table::can_i_win(n, total), answer, "{n}, {total}");
            }
        }
        for total in [20, 21, 63, 105, 158, 189, 205, 210, 211, 300] {
            let answer = memo::can_i_win(20, total);
            assert_eq!(packed_table::can_i_win(20, total), answer, "20, {total}");
        }
    }
}
