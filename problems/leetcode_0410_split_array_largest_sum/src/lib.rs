//! LeetCode 410: Split Array Largest Sum.
//! https://leetcode.com/problems/split-array-largest-sum/
//!
//! Niz se seče na tačno k nepraznih uzastopnih delova tako da najveći zbir
//! dela bude što manji. Brojeva je od 1 do 1000, svaki od 0 do 10^6, a k je
//! od 1 do min(50, n).

pub mod answer_search;
pub mod moving_cut;
pub mod table;

pub type Solution = fn(Vec<i32>, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("table", table::split_array),
    ("moving_cut", moving_cut::split_array),
    ("answer_search", answer_search::split_array),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], k: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec(), k), expected, "{name}: {nums:?} {k}");
        }
    }

    /// Uzor: svi rasporedi k - 1 rezova, kao bitovi između brojeva.
    fn expected(nums: &[i32], k: i32) -> i32 {
        let mut best = i32::MAX;
        for cuts in 0..1_u32 << (nums.len() - 1) {
            if cuts.count_ones() as i32 != k - 1 {
                continue;
            }
            let (mut worst, mut sum) = (0, 0);
            for (i, &x) in nums.iter().enumerate() {
                if i > 0 && cuts >> (i - 1) & 1 == 1 {
                    sum = 0;
                }
                sum += x;
                worst = worst.max(sum);
            }
            best = best.min(worst);
        }
        best
    }

    fn random() -> impl FnMut(u64) -> u64 {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[7, 2, 5, 10, 8], 2, 18);
        check(&[1, 2, 3, 4, 5], 2, 9);
        check(&[1, 4, 4], 3, 4);
    }

    #[test]
    fn borders_and_zeros() {
        check(&[5], 1, 5);
        check(&[0], 1, 0);
        check(&[0, 0, 0], 1, 0);
        check(&[0, 0, 0], 2, 0);
        check(&[0, 0, 0], 3, 0);
        check(&[0, 0, 9, 0, 0], 3, 9);
        check(&[0, 0, 9, 0, 0], 5, 9);
        check(&[3, 1, 4, 1, 5], 1, 14);
        check(&[3, 1, 4, 1, 5], 5, 5);
        // punjenje potroši samo jedan deo, a traže se tri
        check(&[1, 1, 100], 3, 100);
    }

    #[test]
    fn random_small() {
        let mut below = random();
        for _ in 0..20_000 {
            let n = 1 + below(8) as usize;
            let k = 1 + below(n as u64) as i32;
            let top = [2, 4, 12, 1_000_001][below(4) as usize];
            let nums: Vec<i32> = (0..n).map(|_| below(top) as i32).collect();
            let answer = expected(&nums, k);
            check(&nums, k, answer);
            // odgovor je zbir nekog uzastopnog dela
            let is_sum =
                (0..n).any(|a| (a + 1..=n).any(|b| nums[a..b].iter().sum::<i32>() == answer));
            assert!(is_sum);
        }
    }

    #[test]
    fn largest_inputs() {
        let top = 1_000_000;
        check(&[top; 1_000], 1, 1_000 * top);
        check(&[top; 1_000], 50, 20 * top);
        check(&[top; 1_000], 49, 21 * top);
        check(&[top; 50], 50, top);
        let mut below = random();
        for k in [1, 2, 3, 10, 50] {
            for limit in [2, 1_000_001] {
                let nums: Vec<i32> = (0..1_000).map(|_| below(limit) as i32).collect();
                check(&nums, k, moving_cut::split_array(nums.clone(), k));
            }
        }
    }
}
