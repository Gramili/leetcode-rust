//! LeetCode 453: Minimum Moves to Equal Array Elements.
//! https://leetcode.com/problems/minimum-moves-to-equal-array-elements/
//!
//! U jednom potezu tačno n - 1 brojeva poraste za jedan. Koliko je najmanje
//! poteza potrebno da svi budu jednaki? Brojeva je od 1 do 10^5, svaki od
//! -10^9 do 10^9, a odgovor staje u 32 bita.

pub mod simulate;
pub mod sorted_steps;
pub mod sum_minus_min;

pub type Solution = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("simulate", simulate::min_moves),
    ("sorted_steps", sorted_steps::min_moves),
    ("sum_minus_min", sum_minus_min::min_moves),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::{HashSet, VecDeque};

    fn check(nums: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec()), expected, "{name}: {nums:?}");
        }
    }

    /// Bez izvođenja poteza, koje bi trajalo predugo.
    fn check_fast(nums: &[i32], expected: i32) {
        for (name, solve) in &SOLUTIONS[1..] {
            assert_eq!(solve(nums.to_vec()), expected, "{name}");
        }
    }

    /// Najmanji broj poteza po definiciji: pretraga u širinu kroz sve
    /// nizove koji mogu da nastanu, bez ikakvog zapažanja o potezu.
    fn by_search(nums: &[i32]) -> i32 {
        let mut seen = HashSet::from([nums.to_vec()]);
        let mut queue = VecDeque::from([(nums.to_vec(), 0)]);
        while let Some((now, moves)) = queue.pop_front() {
            if now.iter().all(|x| *x == now[0]) {
                return moves;
            }
            for skip in 0..now.len() {
                let mut next = now.clone();
                for (i, x) in next.iter_mut().enumerate() {
                    *x += i32::from(i != skip);
                }
                if seen.insert(next.clone()) {
                    queue.push_back((next, moves + 1));
                }
            }
        }
        unreachable!("uvek može da se stigne do jednakih")
    }

    struct Random(u64);

    impl Random {
        fn below(&mut self, limit: u64) -> u64 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 20) % limit
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 3], 3);
        check(&[1, 1, 1], 0);
    }

    #[test]
    fn borders() {
        check(&[7], 0);
        check(&[-1_000_000_000], 0);
        check(&[1_000_000_000, 1_000_000_000], 0);
        check(&[5, 1], 4);
        check(&[-3, 0, -3], 3);
        check(&[1_000_000_000, 999_999_990, 999_999_995], 15);
    }

    /// Odgovor staje u i32, a zbir brojeva ne.
    #[test]
    fn sum_does_not_fit() {
        check_fast(&[-1_000_000_000, 1_000_000_000], 2_000_000_000);
        check_fast(&[1_000_000_000; 100_000], 0);
        check_fast(&[-1_000_000_000; 100_000], 0);
        let mut nums = vec![1_000_000_000; 100_000];
        nums[70_000] -= 21_474;
        check_fast(&nums, 21_474 * 99_999);
        // najveći mogući odgovor, 2^31 - 1
        check_fast(&[-1_000_000_000, 1_000_000_000, -852_516_353], i32::MAX);
    }

    #[test]
    fn same_as_search() {
        let mut random = Random(0x9E37_79B9_7F4A_7C15);
        for _ in 0..300 {
            let n = 1 + random.below(4) as usize;
            let nums: Vec<i32> = (0..n).map(|_| random.below(4) as i32 - 2).collect();
            check(&nums, by_search(&nums));
        }
    }

    #[test]
    fn random() {
        let mut random = Random(0x2545_F491_4F6C_DD1D);
        for _ in 0..3_000 {
            let n = 1 + random.below(12) as usize;
            let base = random.below(2_000_000_000 - 40) as i32 - 1_000_000_000;
            let nums: Vec<i32> = (0..n).map(|_| base + random.below(40) as i32).collect();
            let min = *nums.iter().min().unwrap();
            check(&nums, nums.iter().map(|x| x - min).sum());
        }
    }
}
