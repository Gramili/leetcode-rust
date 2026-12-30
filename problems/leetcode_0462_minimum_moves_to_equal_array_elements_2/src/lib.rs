//! LeetCode 462: Minimum Moves to Equal Array Elements II.
//! https://leetcode.com/problems/minimum-moves-to-equal-array-elements-ii/
//!
//! U jednom potezu se jedan broj poveća ili smanji za jedan. Koliko je
//! najmanje poteza potrebno da svi budu jednaki? Brojeva je od 1 do 10^5,
//! svaki od -10^9 do 10^9, a odgovor staje u 32 bita.

pub mod every_target;
pub mod quickselect;
pub mod select_nth;
pub mod two_ends;

pub type Solution = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("every_target", every_target::min_moves2),
    ("two_ends", two_ends::min_moves2),
    ("quickselect", quickselect::min_moves2),
    ("select_nth", select_nth::min_moves2),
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

    /// Bez probe svakog cilja, koja bi trajala predugo.
    fn check_fast(nums: &[i32], expected: i32) {
        for (name, solve) in &SOLUTIONS[1..] {
            assert_eq!(solve(nums.to_vec()), expected, "{name}");
        }
    }

    fn cost(nums: &[i32], target: i32) -> i64 {
        nums.iter()
            .map(|&x| (i64::from(x) - i64::from(target)).abs())
            .sum()
    }

    /// Najmanji broj poteza po definiciji: pretraga u širinu kroz nizove
    /// koji mogu da nastanu, bez ikakve pretpostavke o cilju.
    fn by_search(nums: &[i32]) -> i32 {
        let mut seen = HashSet::from([nums.to_vec()]);
        let mut queue = VecDeque::from([(nums.to_vec(), 0)]);
        while let Some((now, moves)) = queue.pop_front() {
            if now.iter().all(|x| *x == now[0]) {
                return moves;
            }
            for i in 0..now.len() {
                for step in [-1, 1] {
                    let mut next = now.clone();
                    next[i] += step;
                    if seen.insert(next.clone()) {
                        queue.push_back((next, moves + 1));
                    }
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
        check(&[1, 2, 3], 2);
        check(&[1, 10, 2, 9], 16);
    }

    #[test]
    fn borders() {
        check(&[7], 0);
        check(&[-1_000_000_000], 0);
        check(&[4, 4, 4, 4], 0);
        check(&[5, 1], 4);
        check(&[0, 0, 1, 1, 6], 7);
        check(&[-3, 0, -3], 3);
    }

    /// Prosek vuče ka sebi najdalji broj, pa je zbir do njega veći.
    #[test]
    fn mean_is_worse() {
        let nums = [1, 2, 3, 4, 100];
        assert_eq!(nums.iter().sum::<i32>() / 5, 22);
        assert_eq!(cost(&nums, 22), 156);
        check(&nums, 101);
    }

    /// Svaki cilj između dva srednja broja je jednako dobar, i nijedan drugi.
    #[test]
    fn even_count_has_many_targets() {
        let nums = [1, 2, 9, 10];
        for target in -5..=20 {
            let best = (2..=9).contains(&target);
            assert_eq!(cost(&nums, target) == 16, best, "{target}");
        }
    }

    /// Najveća razlika i najveći odgovor: testovi rade sa proverom
    /// prelivanja, pa bi svaki korak koji ne staje u i32 prekinuo test.
    #[test]
    fn extremes_fit() {
        let (low, high) = (-1_000_000_000, 1_000_000_000);
        check(&[low, high], 2_000_000_000);
        check(&[high, low, low], 2_000_000_000);
        // 2^31 - 1, najveći odgovor koji staje
        check(&[low, high, 147_483_647, 0], i32::MAX);
        // za cilj `high` zbir ne staje u i32, a za najbolji samo 2·10^9
        let mut nums = vec![low; 3_000];
        nums[1_234] = high;
        check(&nums, 2_000_000_000);
        let mut nums = vec![low; 100_000];
        nums[70_000] = high;
        check_fast(&nums, 2_000_000_000);
    }

    #[test]
    fn same_as_search() {
        let mut random = Random(0x9E37_79B9_7F4A_7C15);
        for _ in 0..200 {
            let n = 1 + random.below(4) as usize;
            let nums: Vec<i32> = (0..n).map(|_| random.below(5) as i32 - 2).collect();
            check(&nums, by_search(&nums));
        }
    }

    /// Svi celi ciljevi, a ne samo brojevi iz niza.
    #[test]
    fn random() {
        let mut random = Random(0x2545_F491_4F6C_DD1D);
        for _ in 0..3_000 {
            let n = 1 + random.below(40) as usize;
            let spread = 1 + random.below(60);
            let nums: Vec<i32> = (0..n)
                .map(|_| random.below(spread) as i32 - spread as i32 / 2)
                .collect();
            let best = (-31..=31).map(|t| cost(&nums, t)).min().unwrap();
            check(&nums, best as i32);
        }
    }

    #[test]
    fn longest() {
        let mut random = Random(77);
        let mut nums: Vec<i32> = (0..100_000)
            .map(|_| random.below(40_001) as i32 - 20_000)
            .collect();
        let expected = |nums: &[i32]| {
            let mut sorted = nums.to_vec();
            sorted.sort();
            cost(nums, sorted[nums.len() / 2]) as i32
        };
        check_fast(&nums, expected(&nums));
        nums.sort();
        check_fast(&nums, expected(&nums));
        nums.reverse();
        check_fast(&nums, expected(&nums));
        nums.iter_mut().for_each(|x| *x %= 3);
        check_fast(&nums, expected(&nums));
    }

    /// Kad povećanje košta `up`, a smanjenje `down`, najbolji cilj je na
    /// udelu down / (up + down) uređenog niza. Medijana je slučaj up = down.
    #[test]
    fn different_prices() {
        let mut random = Random(5);
        for _ in 0..2_000 {
            let n = 1 + random.below(20) as usize;
            let mut nums: Vec<i32> = (0..n).map(|_| random.below(50) as i32).collect();
            let (up, down) = (1 + random.below(5) as i32, 1 + random.below(5) as i32);
            let price = |t: i32| -> i32 {
                let one = |x: &i32| (t - x).max(0) * up + (x - t).max(0) * down;
                nums.iter().map(one).sum()
            };
            let best = (0..50).map(price).min().unwrap();
            nums.sort_unstable();
            let place = n * down as usize / (up + down) as usize;
            let target = nums[place];
            let one = |x: &i32| (target - x).max(0) * up + (x - target).max(0) * down;
            assert_eq!(nums.iter().map(one).sum::<i32>(), best);
        }
    }
}
