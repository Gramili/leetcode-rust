//! LeetCode 368: Largest Divisible Subset.
//! https://leetcode.com/problems/largest-divisible-subset/
//!
//! Iz spiska različitih pozitivnih brojeva izaberi što više njih, tako da u
//! svakom izabranom paru jedan broj deli drugi. Kad ima više najvećih
//! izbora, prihvata se bilo koji, u bilo kom redosledu.

pub mod best_ending_here;
pub mod by_length;
pub mod take_or_skip;

pub type Solution = fn(Vec<i32>) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("take_or_skip", take_or_skip::largest_divisible_subset),
    (
        "best_ending_here",
        best_ending_here::largest_divisible_subset,
    ),
    ("by_length", by_length::largest_divisible_subset),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Odgovor se ne poredi sa jednim određenim skupom, nego se proverava
    /// osobina: članovi su iz ulaza, različiti, i svaki par je deljiv.
    fn assert_valid(name: &str, nums: &[i32], answer: &[i32], size: usize) {
        assert_eq!(answer.len(), size, "{name}: {nums:?} -> {answer:?}");
        for (i, a) in answer.iter().enumerate() {
            assert!(nums.contains(a), "{name}: {a} nije iz ulaza");
            for b in &answer[..i] {
                assert_ne!(a, b, "{name}: {a} je dvaput");
                assert!(a % b == 0 || b % a == 0, "{name}: {a} i {b}");
            }
        }
    }

    fn check(nums: &[i32], size: usize) {
        for (name, solve) in SOLUTIONS {
            assert_valid(name, nums, &solve(nums.to_vec()), size);
        }
    }

    /// Uzor bez uređivanja i bez lanaca: svaki podskup, svaki par.
    fn largest(nums: &[i32]) -> usize {
        let good = |mask: u32| {
            let chosen = |i: &usize| mask >> i & 1 == 1;
            (0..nums.len()).filter(chosen).all(|i| {
                (0..i)
                    .filter(chosen)
                    .all(|j| nums[i] % nums[j] == 0 || nums[j] % nums[i] == 0)
            })
        };
        let masks = (0..1_u32 << nums.len()).filter(|&mask| good(mask));
        masks.map(u32::count_ones).max().unwrap_or(0) as usize
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 3], 2);
        check(&[1, 2, 4, 8], 4);
    }

    #[test]
    fn borders() {
        check(&[], 0);
        check(&[7], 1);
        check(&[1], 1);
        check(&[5, 7, 11, 13], 1);
        // uzimanje redom krene sa 3, 9 i stane
        check(&[16, 3, 50, 9, 48, 4, 12, 8], 4);
        // brojevi blizu granice tipa
        check(&[2_000_000_000, 1_000_000_000, 1_999_999_999], 2);
        check(&[i32::MAX, 1, i32::MAX - 1], 2);
    }

    /// Najduži mogući lanac: svaki član je bar dvaput veći od prethodnog.
    #[test]
    fn powers_of_two() {
        let mut nums: Vec<i32> = (0..31).map(|k| 1 << k).collect();
        nums.reverse();
        for (name, solve) in &SOLUTIONS[1..] {
            assert_valid(name, &nums, &solve(nums.clone()), 31);
        }
    }

    #[test]
    fn random_against_every_subset() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        };
        for _ in 0..2_000 {
            let top = 12 + below(60);
            let mut nums: Vec<i32> = (0..1 + below(11)).map(|_| 1 + below(top) as i32).collect();
            nums.sort_unstable();
            nums.dedup();
            for i in (1..nums.len()).rev() {
                nums.swap(i, below(i + 1));
            }
            check(&nums, largest(&nums));
        }
    }

    /// Najviše dozvoljeno: 1.000 brojeva. Od 1 do 1.000 je najduži lanac
    /// 1, 2, 4, ..., 512, dakle deset članova.
    #[test]
    fn longest_input() {
        let nums: Vec<i32> = (1..=1_000).rev().collect();
        check(&nums, 10);

        // među 1.000 uzastopnih velikih brojeva nijedan ne deli drugi
        let nums: Vec<i32> = (0..1_000).map(|i| 1_999_999_000 + i).collect();
        check(&nums, 1);

        // mnogo delilaca: 2^a 3^b 5^c 7^d, i duga dva lanca se porede
        let mut nums = vec![1_i64];
        for p in [2, 3, 5, 7] {
            for i in 0.. {
                let Some(&x) = nums.get(i) else { break };
                if x * p <= 2_000_000_000 {
                    nums.push(x * p);
                }
            }
            nums.sort_unstable();
            nums.dedup();
        }
        let nums: Vec<i32> = nums.iter().take(1_000).map(|&x| x as i32).collect();
        assert_eq!(nums.len(), 1_000);
        let expected = best_ending_here::largest_divisible_subset(nums.clone());
        for (name, solve) in &SOLUTIONS[1..] {
            assert_valid(name, &nums, &solve(nums.clone()), expected.len());
        }
    }
}
