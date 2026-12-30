//! LeetCode 491: Non-decreasing Subsequences.
//! https://leetcode.com/problems/non-decreasing-subsequences/
//!
//! Svi različiti podnizovi sa bar dva broja u kojima nijedan broj nije
//! manji od prethodnog, bilo kojim redom. Niz ima od 1 do 15 brojeva,
//! svaki od -100 do 100.

pub mod all_masks;
pub mod take_or_skip;
pub mod tried_per_level;

pub type Solution = fn(Vec<i32>) -> Vec<Vec<i32>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("all_masks", all_masks::find_subsequences),
    ("tried_per_level", tried_per_level::find_subsequences),
    ("take_or_skip", take_or_skip::find_subsequences),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::BTreeSet;

    /// Redosled spiska nije propisan, a duplikat mora da se vidi.
    fn solve_sorted(solve: Solution, nums: &[i32]) -> Vec<Vec<i32>> {
        let mut got = solve(nums.to_vec());
        got.sort_unstable();
        got
    }

    fn check(nums: &[i32], expected: &[&[i32]]) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve_sorted(solve, nums), expected, "{name}: {nums:?}");
        }
    }

    /// Uzor bez ijednog pravila o duplikatima: podnizovi svakog početka
    /// niza kao skup, a red se proverava tek na kraju.
    fn expected(nums: &[i32]) -> Vec<Vec<i32>> {
        let mut all = BTreeSet::from([Vec::new()]);
        for &x in nums {
            let longer: Vec<Vec<i32>> = all.iter().map(|s| [&s[..], &[x]].concat()).collect();
            all.extend(longer);
        }
        all.retain(|s| s.len() > 1 && s.windows(2).all(|w| w[0] <= w[1]));
        all.into_iter().collect()
    }

    #[test]
    fn leetcode_examples() {
        check(
            &[4, 6, 7, 7],
            &[
                &[4, 6],
                &[4, 6, 7],
                &[4, 6, 7, 7],
                &[4, 7],
                &[4, 7, 7],
                &[6, 7],
                &[6, 7, 7],
                &[7, 7],
            ],
        );
        check(&[4, 4, 3, 2, 1], &[&[4, 4]]);
    }

    /// Jednaki brojevi nisu susedni, pa poređenje sa prethodnim nije
    /// dovoljno; a posle uređivanja bi nastali i podnizovi kojih nema.
    #[test]
    fn order_matters() {
        let real: &[&[i32]] = &[&[4, 6], &[4, 6, 7], &[4, 7], &[4, 7, 7], &[6, 7], &[7, 7]];
        check(&[4, 7, 6, 7], real);
        assert_eq!(expected(&[4, 6, 7, 7]).len(), real.len() + 2);
        check(&[3, 1], &[]);
        check(&[1, 2, 1, 1], &[&[1, 1], &[1, 1, 1], &[1, 2]]);
    }

    #[test]
    fn borders() {
        check(&[5], &[]);
        check(&[-100, 100], &[&[-100, 100]]);
        check(&[100, -100], &[]);
        check(&[-100, -100], &[&[-100, -100]]);
        check(&[0, -1, 0], &[&[-1, 0], &[0, 0]]);
    }

    /// Najduži niz: svi izbori, samo dužine, ili ništa.
    #[test]
    fn longest() {
        let growing: Vec<i32> = (0..15).collect();
        let falling: Vec<i32> = (0..15).rev().collect();
        for (name, solve) in SOLUTIONS {
            let all = solve_sorted(solve, &growing);
            assert_eq!(all.len(), (1 << 15) - 16, "{name}");
            assert!(all.windows(2).all(|w| w[0] < w[1]), "{name}");
            let equal = solve_sorted(solve, &[7; 15]);
            let lengths: Vec<usize> = equal.iter().map(Vec::len).collect();
            assert_eq!(lengths, (2..=15).collect::<Vec<_>>(), "{name}");
            assert!(solve(falling.clone()).is_empty(), "{name}");
        }
    }

    #[test]
    fn random_inputs() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for round in 0..600 {
            // malo vrednosti daje mnogo jednakih na razmaku
            let kinds = [2, 4, 201][round % 3];
            let longest = if round % 50 == 0 { 15 } else { 9 };
            let nums: Vec<i32> = (0..1 + next(longest))
                .map(|_| next(kinds) as i32 - kinds as i32 / 2)
                .collect();
            let want = expected(&nums);
            for (name, solve) in SOLUTIONS {
                assert_eq!(solve_sorted(solve, &nums), want, "{name}: {nums:?}");
            }
        }
    }
}
