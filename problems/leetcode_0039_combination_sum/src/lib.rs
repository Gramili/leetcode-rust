//! LeetCode 39: Combination Sum.
//! https://leetcode.com/problems/combination-sum/
//!
//! Sve kombinacije datih različitih brojeva čiji je zbir target. Isti broj
//! sme da se uzme više puta. Redosled rezultata nije bitan.

pub mod backtracking;
pub mod brute_force;
pub mod reachable_sums;
pub mod sum_table;

pub type Solver = fn(Vec<i32>, i32) -> Vec<Vec<i32>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::combination_sum),
    ("sum_table", sum_table::combination_sum),
    ("backtracking", backtracking::combination_sum),
    ("reachable_sums", reachable_sums::combination_sum),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Ni redosled kombinacija ni redosled brojeva u njima nije propisan.
    fn normal(mut lists: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
        for list in &mut lists {
            list.sort_unstable();
        }
        lists.sort_unstable();
        lists
    }

    fn check(candidates: &[i32], target: i32, expected: &[&[i32]]) {
        for (name, solve) in SOLUTIONS {
            let got = normal(solve(candidates.to_vec(), target));
            assert_eq!(got, expected, "{name}: {candidates:?} {target}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[2, 3, 6, 7], 7, &[&[2, 2, 3], &[7]]);
        check(&[2, 3, 5], 8, &[&[2, 2, 2, 2], &[2, 3, 3], &[3, 5]]);
        check(&[2], 1, &[]);
    }

    #[test]
    fn unsorted_input() {
        check(&[7, 3, 6, 2], 7, &[&[2, 2, 3], &[7]]);
        check(&[8, 4, 12], 12, &[&[4, 4, 4], &[4, 8], &[12]]);
    }

    #[test]
    fn no_combination() {
        check(&[4, 6, 10], 15, &[]);
        check(&[40], 39, &[]);
    }

    /// Najveći zbir i najveći broj koje zadatak dozvoljava.
    #[test]
    fn limits() {
        for (name, solve) in &SOLUTIONS[1..] {
            let got = normal(solve(vec![40, 20, 39], 40));
            assert_eq!(got, [vec![20, 20], vec![40]], "{name}");
            let evens: Vec<i32> = (1..=20).map(|x| 2 * x).collect();
            assert_eq!(solve(evens, 39), Vec::<Vec<i32>>::new(), "{name}");
        }
    }

    /// Broj kombinacija bez njihovog pravljenja: tabela po zbiru.
    fn count(candidates: &[i32], target: i32) -> usize {
        let mut ways = vec![0; target as usize + 1];
        ways[0] = 1;
        for &x in candidates {
            for s in x as usize..ways.len() {
                ways[s] += ways[s - x as usize];
            }
        }
        ways[target as usize]
    }

    /// Svaka je ispravna, sve su različite, a ima ih koliko treba.
    #[test]
    fn random_inputs() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state % limit
        };
        for _ in 0..300 {
            let mut pool: Vec<i32> = (2..=40).collect();
            let candidates: Vec<i32> = (0..1 + next(8))
                .map(|_| pool.swap_remove(next(pool.len() as u64) as usize))
                .collect();
            let target = 1 + next(40) as i32;
            for (name, solve) in SOLUTIONS {
                // Gruba sila je za velike zbirove prespora.
                if name == "brute_force" && target > 20 {
                    continue;
                }
                let got = normal(solve(candidates.clone(), target));
                let what = format!("{name}: {candidates:?} {target}");
                assert_eq!(got.len(), count(&candidates, target), "{what}");
                assert!(got.windows(2).all(|w| w[0] != w[1]), "{what}");
                for list in &got {
                    assert_eq!(list.iter().sum::<i32>(), target, "{what}");
                    assert!(list.iter().all(|x| candidates.contains(x)));
                }
            }
        }
    }
}
