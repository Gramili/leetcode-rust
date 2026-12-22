//! LeetCode 70: Climbing Stairs.
//! https://leetcode.com/problems/climbing-stairs/
//!
//! Na koliko načina se može popeti uz n stepenika, ako se u jednom skoku
//! prelazi jedan ili dva.

pub mod matrix_power;
pub mod memo;
pub mod recursive;
pub mod two_variables;

pub type Solver = fn(i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("recursive", recursive::climb_stairs),
    ("memo", memo::climb_stairs),
    ("two_variables", two_variables::climb_stairs),
    ("matrix_power", matrix_power::climb_stairs),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(n: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            // Za n = 45 bi rekurzija napravila preko tri milijarde poziva.
            if name == "recursive" && n > 27 {
                continue;
            }
            assert_eq!(solve(n), expected, "{name}: n = {n}");
        }
    }

    /// Stvarno ispisuje sve načine, bez ikakve formule.
    fn all_ways(left: i32, path: &mut Vec<i32>, out: &mut Vec<Vec<i32>>) {
        if left == 0 {
            out.push(path.clone());
            return;
        }
        for jump in 1..=left.min(2) {
            path.push(jump);
            all_ways(left - jump, path, out);
            path.pop();
        }
    }

    #[test]
    fn leetcode_examples() {
        check(2, 2);
        check(3, 3);
    }

    #[test]
    fn first_values() {
        for (n, expected) in [1, 2, 3, 5, 8, 13, 21, 34, 55, 89].into_iter().enumerate() {
            check(n as i32 + 1, expected);
        }
    }

    #[test]
    fn same_as_listing_every_way() {
        for n in 1..=18 {
            let mut out = Vec::new();
            all_ways(n, &mut Vec::new(), &mut out);
            let total = out.len();
            assert!(out.iter().all(|way| way.iter().sum::<i32>() == n));
            out.sort();
            out.dedup();
            assert_eq!(out.len(), total, "isti način se pojavio dvaput");
            check(n, total as i32);
        }
    }

    #[test]
    fn every_allowed_n() {
        // Testovi rade sa proverom prekoračenja, pa ovo potvrđuje i da
        // nijedan međurezultat ne izlazi iz i32.
        let (mut here, mut next) = (1_i64, 1_i64);
        for n in 1..=45 {
            (here, next) = (next, here + next);
            check(n, here as i32);
        }
        check(45, 1_836_311_903);
    }

    #[test]
    fn same_as_sum_of_combinations() {
        // Ako je dvojki tačno t, bira se koji od n - t skokova su dvojke.
        for n in 1..=45_u64 {
            let choose = |n: u64, k: u64| (1..=k).fold(1, |c, i| c * (n - k + i) / i);
            let sum: u64 = (0..=n / 2).map(|twos| choose(n - twos, twos)).sum();
            check(n as i32, sum as i32);
        }
    }
}
