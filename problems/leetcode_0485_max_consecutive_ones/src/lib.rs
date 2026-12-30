//! LeetCode 485: Max Consecutive Ones.
//! https://leetcode.com/problems/max-consecutive-ones/
//!
//! Niz ima samo nule i jedinice. Vrati koliko najviše jedinica stoji
//! zaredom. Dužina niza je od 1 do 10^5.

pub mod branchless;
pub mod brute_force;
pub mod counter;
pub mod jump;

pub type Solution = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("brute_force", brute_force::find_max_consecutive_ones),
    ("counter", counter::find_max_consecutive_ones),
    ("branchless", branchless::find_max_consecutive_ones),
    ("jump", jump::find_max_consecutive_ones),
];

#[cfg(test)]
mod tests {
    use super::*;

    const N: usize = 100_000;

    fn check(nums: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            // Gruba sila bi za skoro sve jedinice išla milijarde koraka.
            if name == "brute_force" && nums.len() == N {
                continue;
            }
            let start = &nums[..nums.len().min(40)];
            assert_eq!(solve(nums.to_vec()), expected, "{name}: {start:?}");
        }
    }

    /// Po definiciji: najduži deo bez ijedne nule.
    fn expected(nums: &[i32]) -> i32 {
        (1..=nums.len())
            .rev()
            .find(|&len| nums.windows(len).any(|w| w.iter().all(|&x| x == 1)))
            .unwrap_or(0) as i32
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 1, 0, 1, 1, 1], 3);
        check(&[1, 0, 1, 1, 0, 1], 2);
    }

    #[test]
    fn borders() {
        check(&[1], 1);
        check(&[0], 0);
        check(&[0; 9], 0);
        check(&[1; 9], 9);
        check(&[1, 0], 1);
        check(&[0, 1], 1);
        // Najduži je na početku, u sredini, pa na kraju.
        check(&[1, 1, 1, 0, 1, 1], 3);
        check(&[1, 0, 1, 1, 1, 0, 1], 3);
        check(&[0, 1, 1, 0, 1, 1, 1], 3);
        // Rekord se obara za po jedan.
        check(&[1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1], 4);
    }

    #[test]
    fn largest_input() {
        check(&vec![1; N], N as i32);
        check(&vec![0; N], 0);
        let mut nums = vec![1; N];
        nums[N / 2] = 0;
        check(&nums, N as i32 / 2);
    }

    /// Svi nizovi do dvanaest brojeva.
    #[test]
    fn every_short_array() {
        for len in 1..=12 {
            for bits in 0..1 << len {
                let nums: Vec<i32> = (0..len).map(|i| bits >> i & 1).collect();
                check(&nums, expected(&nums));
            }
        }
    }

    /// Slučajni nizovi, od retkih do čestih nula.
    #[test]
    fn random_arrays() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut below = move |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..2_000 {
            let (n, rare) = (1 + below(120), 2 + below(30));
            let nums: Vec<i32> = (0..n).map(|_| i32::from(below(rare) != 0)).collect();
            check(&nums, expected(&nums));
        }
    }
}
