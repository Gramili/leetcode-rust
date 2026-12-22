//! LeetCode 40: Combination Sum II.
//! https://leetcode.com/problems/combination-sum-ii/
//!
//! Sve različite kombinacije čiji je zbir target. Svaki broj iz niza sme da
//! se uzme najviše jednom, a vrednosti u nizu mogu da se ponavljaju.

pub mod brute_force;
pub mod reachable_sums;
pub mod skip_duplicates;
pub mod sum_table;

pub type Solver = fn(Vec<i32>, i32) -> Vec<Vec<i32>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::combination_sum2),
    ("sum_table", sum_table::combination_sum2),
    ("skip_duplicates", skip_duplicates::combination_sum2),
    ("reachable_sums", reachable_sums::combination_sum2),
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
        let expected: &[&[i32]] = &[&[1, 1, 6], &[1, 2, 5], &[1, 7], &[2, 6]];
        check(&[10, 1, 2, 7, 6, 1, 5], 8, expected);
        check(&[2, 5, 2, 1, 2], 5, &[&[1, 2, 2], &[5]]);
    }

    #[test]
    fn no_combination() {
        check(&[3], 5, &[]);
        check(&[50, 4, 6, 4], 15, &[]);
        // Zbir celog niza je manji od traženog.
        check(&[1, 1, 1], 4, &[]);
    }

    #[test]
    fn all_equal() {
        check(&[2, 2, 2, 2, 2], 6, &[&[2, 2, 2]]);
        check(&[1, 1, 1], 3, &[&[1, 1, 1]]);
    }

    /// Sto jednakih brojeva, koliko zadatak najviše dozvoljava.
    #[test]
    fn hundred_ones() {
        for (name, solve) in &SOLUTIONS[1..] {
            assert_eq!(solve(vec![1; 100], 30), [vec![1; 30]], "{name}");
        }
    }

    /// Broj kombinacija bez njihovog pravljenja: tabela po zbiru, u kojoj
    /// se za svaku vrednost bira broj primeraka.
    fn count(candidates: &[i32], target: i32) -> usize {
        let mut ways = vec![0; target as usize + 1];
        ways[0] = 1;
        for x in 1..=50_usize {
            let have = candidates.iter().filter(|&&c| c == x as i32).count();
            let old = ways.clone();
            for s in 0..ways.len() {
                ways[s] = (0..=have.min(s / x)).map(|k| old[s - k * x]).sum();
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
        for round in 0..300 {
            // Mali opseg daje mnogo jednakih brojeva.
            let highest = if round % 2 == 0 { 6 } else { 50 };
            let candidates: Vec<i32> = (0..1 + next(12))
                .map(|_| 1 + next(highest) as i32)
                .collect();
            let target = 1 + next(30) as i32;
            for (name, solve) in SOLUTIONS {
                let got = normal(solve(candidates.clone(), target));
                let what = format!("{name}: {candidates:?} {target}");
                assert_eq!(got.len(), count(&candidates, target), "{what}");
                assert!(got.windows(2).all(|w| w[0] != w[1]), "{what}");
                for list in &got {
                    assert_eq!(list.iter().sum::<i32>(), target, "{what}");
                    // Nijedan broj nije uzet više puta nego što ga ima.
                    for x in list {
                        let used = list.iter().filter(|y| *y == x).count();
                        let have = candidates.iter().filter(|y| *y == x);
                        assert!(used <= have.count(), "{what}");
                    }
                }
            }
        }
    }
}
