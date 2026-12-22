//! LeetCode 216: Combination Sum III.
//! https://leetcode.com/problems/combination-sum-iii/
//!
//! Svi izbori k različitih cifara od 1 do 9 čiji je zbir n.

pub mod all_masks;
pub mod backtracking;
pub mod sum_table;

pub type Solver = fn(i32, i32) -> Vec<Vec<i32>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("all_masks", all_masks::combination_sum3),
    ("sum_table", sum_table::combination_sum3),
    ("backtracking", backtracking::combination_sum3),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Zadatak ne propisuje redosled, pa se pre poređenja sve uredi.
    fn sorted(mut all: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
        for one in &mut all {
            one.sort_unstable();
        }
        all.sort_unstable();
        all
    }

    fn check(k: i32, n: i32, expected: &[&[i32]]) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(sorted(solve(k, n)), expected, "{name}: k = {k}, n = {n}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(3, 7, &[&[1, 2, 4]]);
        check(3, 9, &[&[1, 2, 6], &[1, 3, 5], &[2, 3, 4]]);
        check(4, 1, &[]); // najmanji zbir četiri cifre je 10
    }

    /// Tačno na granici mogućeg, i prvi zbir preko nje.
    #[test]
    fn limits_of_the_sum() {
        check(3, 6, &[&[1, 2, 3]]);
        check(3, 5, &[]);
        check(3, 24, &[&[7, 8, 9]]);
        check(3, 25, &[]);
        check(2, 17, &[&[8, 9]]);
        check(2, 18, &[]); // 9 + 9 nije dozvoljeno
        check(9, 45, &[&[1, 2, 3, 4, 5, 6, 7, 8, 9]]);
        check(9, 60, &[]);
    }

    /// Svi dozvoljeni ulazi, prema nabrajanju bez ikakvog odsecanja.
    #[test]
    fn every_input() {
        fn plain(from: i32, need: i32, chosen: &mut Vec<i32>, all: &mut Vec<Vec<i32>>) {
            if need == 0 {
                all.push(chosen.clone());
                return;
            }
            for digit in from..=9 {
                chosen.push(digit);
                plain(digit + 1, need - 1, chosen, all);
                chosen.pop();
            }
        }
        for k in 2..=9 {
            let mut all = Vec::new();
            plain(1, k, &mut Vec::new(), &mut all);
            for n in 1..=60 {
                let with_sum = all.iter().filter(|c| c.iter().sum::<i32>() == n);
                let expected = sorted(with_sum.cloned().collect());
                for (name, solve) in SOLUTIONS {
                    assert_eq!(sorted(solve(k, n)), expected, "{name}: k = {k}, n = {n}");
                }
            }
        }
    }

    /// Za k cifara je moguć svaki zbir od najmanjeg do najvećeg. Zato grana
    /// koja prođe proveru uvek vodi do bar jednog izbora.
    #[test]
    fn every_sum_between_the_limits_is_possible() {
        for k in 2..=9 {
            let (least, most) = (k * (k + 1) / 2, k * (19 - k) / 2);
            for n in 1..=60 {
                let exists = !backtracking::combination_sum3(k, n).is_empty();
                assert_eq!(exists, (least..=most).contains(&n), "k = {k}, n = {n}");
            }
        }
    }
}
