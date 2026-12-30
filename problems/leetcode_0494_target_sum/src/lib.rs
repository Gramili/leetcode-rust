//! LeetCode 494: Target Sum.
//! https://leetcode.com/problems/target-sum/
//!
//! Na koliko načina ispred svakog broja može da se stavi + ili -, tako da
//! ukupno bude target. Brojeva ima od 1 do 20, svaki od 0 do 1000, zbir im
//! je najviše 1000, a cilj je od -1000 do 1000.

pub mod subset_count;
pub mod sum_map;
pub mod try_signs;

pub type Solution = fn(Vec<i32>, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("try_signs", try_signs::find_target_sum_ways),
    ("sum_map", sum_map::find_target_sum_ways),
    ("subset_count", subset_count::find_target_sum_ways),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], target: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            let got = solve(nums.to_vec(), target);
            assert_eq!(got, expected, "{name}: {nums:?}, {target}");
        }
    }

    /// Uzor bez rekurzije: svaka maska znakova sabrana ispočetka.
    fn expected(nums: &[i32], target: i32) -> i32 {
        let signed = |mask: u32| -> i32 {
            let sign = |i: usize| if mask >> i & 1 == 1 { -1 } else { 1 };
            nums.iter().enumerate().map(|(i, x)| sign(i) * x).sum()
        };
        (0..1 << nums.len())
            .filter(|&m| signed(m) == target)
            .count() as i32
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 1, 1, 1, 1], 3, 5);
        check(&[1], 1, 1);
    }

    /// Svaka nula ima dva znaka, i oba se broje.
    #[test]
    fn zeros() {
        check(&[0], 0, 2);
        check(&[0], 1, 0);
        check(&[0, 0, 0], 0, 8);
        check(&[0, 1, 0], -1, 4);
        check(&[0, 0, 0, 0, 0, 0, 0, 0, 1], 1, 256);
        check(&[0; 20], 0, 1 << 20);
    }

    #[test]
    fn parity_and_range() {
        // zbir 6: neparan cilj ne može
        check(&[1, 2, 3], 1, 0);
        check(&[1, 2, 3], 0, 2);
        // cilj na samoj granici i preko nje
        check(&[1, 2, 3], 6, 1);
        check(&[1, 2, 3], -6, 1);
        check(&[1, 2, 3], 8, 0);
        check(&[1, 2, 3], -8, 0);
        // parnost je dobra, a grupe ipak nema
        check(&[2, 4], 4, 0);
        check(&[1], 1000, 0);
        check(&[1], -1000, 0);
    }

    #[test]
    fn negative_target_is_a_mirror() {
        let nums = [3, 1, 2, 1, 5, 0, 2];
        for target in 0..=15 {
            let ways = expected(&nums, target);
            check(&nums, target, ways);
            check(&nums, -target, ways);
        }
    }

    #[test]
    fn largest() {
        check(&[1000], 1000, 1);
        check(&[1000], -1000, 1);
        check(&[1000], 0, 0);
        check(&[50; 20], 0, 184_756); // 10 pluseva od 20
        check(&[50; 20], 1000, 1);
        check(&[50; 20], -900, 20);
        check(&[1; 20], 0, 184_756);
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
        for round in 0..1500 {
            let n = 1 + next(10);
            let highest = [3, 10, 1000 / n][round % 3];
            let nums: Vec<i32> = (0..n).map(|_| next(highest + 1) as i32).collect();
            let total: i32 = nums.iter().sum();
            // svaki treći cilj je bilo koji, ostali su u dometu
            let target = if round % 3 == 1 {
                next(2001) as i32 - 1000
            } else {
                next(2 * total as u64 + 1) as i32 - total
            };
            check(&nums, target, expected(&nums, target));
        }
    }
}
