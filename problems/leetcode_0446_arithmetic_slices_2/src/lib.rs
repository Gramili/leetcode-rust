//! LeetCode 446: Arithmetic Slices II - Subsequence.
//! https://leetcode.com/problems/arithmetic-slices-ii-subsequence/
//!
//! Koliko podnizova od bar tri člana ima stalnu razliku susednih članova?
//! Članovi smeju da se preskaču, a podnizovi se razlikuju po mestima, ne po
//! vrednostima. Brojeva je do 1000, bilo kojih u i32; odgovor staje u i32.

pub mod enumerate_all;
pub mod step_maps;
pub mod value_table;

pub type Solution = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("enumerate_all", enumerate_all::number_of_arithmetic_slices),
    ("step_maps", step_maps::number_of_arithmetic_slices),
    ("value_table", value_table::number_of_arithmetic_slices),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec()), expected, "{name}: {nums:?}");
        }
    }

    /// Po definiciji: svaki izbor mesta, bez ijedne skraćenice.
    fn every_subset(nums: &[i32]) -> i32 {
        let good = |set: &usize| {
            let kept = (0..nums.len()).filter(|i| set >> i & 1 == 1);
            let kept: Vec<i64> = kept.map(|i| i64::from(nums[i])).collect();
            kept.len() >= 3 && kept.windows(3).all(|w| w[1] - w[0] == w[2] - w[1])
        };
        (0..1_usize << nums.len()).filter(good).count() as i32
    }

    struct Random(u64);

    impl Random {
        fn below(&mut self, limit: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            ((self.0 >> 20) % limit as u64) as usize
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[2, 4, 6, 8, 10], 7);
        check(&[7, 7, 7, 7, 7], 16);
    }

    #[test]
    fn borders() {
        check(&[5], 0);
        check(&[5, 5], 0);
        check(&[1, 2], 0);
        check(&[1, 2, 3], 1);
        check(&[3, 2, 1], 1);
        check(&[1, 3, 2], 0);
        check(&[1, 2, 4], 0);
        // preskakanje je dozvoljeno
        check(&[1, 100, 2, -50, 3], 1);
        // iste vrednosti na dva mesta su dva podniza
        check(&[1, 2, 2, 3], 2);
        check(&[1, 1, 2, 3], 2);
    }

    /// Razlike koje bi se u 32 bita prelile u neku drugu, naizgled dobru.
    #[test]
    fn step_overflow() {
        check(&[i32::MAX - 1, i32::MAX, i32::MIN], 0);
        check(&[0, i32::MIN, 0], 0);
        check(&[i32::MIN, 0, i32::MIN], 0);
        check(&[i32::MIN, i32::MAX, i32::MIN, i32::MAX], 0);
        check(&[i32::MIN, 0, i32::MAX], 0);
        check(&[i32::MIN + 1, 0, i32::MAX], 1);
        check(&[i32::MIN, i32::MIN, i32::MIN], 1);
    }

    #[test]
    fn random_against_every_subset() {
        let mut random = Random(0x9E37_79B9_7F4A_7C15);
        for _ in 0..4_000 {
            let n = 1 + random.below(10);
            let top = 1 + random.below(12);
            let nums: Vec<i32> = (0..n)
                .map(|_| random.below(top) as i32 - top as i32 / 2)
                .collect();
            check(&nums, every_subset(&nums));
        }
        // krajnje vrednosti tipa, da se vide greške u širini
        let edges = [i32::MIN, i32::MIN + 1, -1, 0, 1, i32::MAX - 1, i32::MAX];
        for _ in 0..2_000 {
            let n = 1 + random.below(9);
            let nums: Vec<i32> = (0..n).map(|_| edges[random.below(7)]).collect();
            check(&nums, every_subset(&nums));
        }
    }

    #[test]
    fn random_longer() {
        let mut random = Random(0x2545_F491_4F6C_DD1D);
        for _ in 0..300 {
            let n = 20 + random.below(60);
            let nums: Vec<i32> = (0..n).map(|_| random.below(n) as i32).collect();
            let answer = enumerate_all::number_of_arithmetic_slices(nums.clone());
            check(&nums, answer);
        }
    }

    /// Najviše jednakih brojeva uz koje odgovor još staje u i32 je 31. Uz
    /// slabe podnizove zbir je tada 2^31 - 32, a svi ostali brojevi dodaju
    /// svoje parove, pa brojači moraju da izdrže više od i32.
    #[test]
    fn largest_answer() {
        let pairs = 31 * 30 / 2;
        let expected = i32::MAX - 31 - pairs;
        let mut nums = vec![7; 31];
        assert_eq!(
            step_maps::number_of_arithmetic_slices(nums.clone()),
            expected
        );
        assert_eq!(
            value_table::number_of_arithmetic_slices(nums.clone()),
            expected
        );
        // još jedan broj, uz koji nema nijednog novog podniza
        nums.push(1_000_000);
        assert_eq!(
            step_maps::number_of_arithmetic_slices(nums.clone()),
            expected
        );
        assert_eq!(value_table::number_of_arithmetic_slices(nums), expected);
    }

    /// Najduži niz sa istim korakom: za korak k (u mestima) i m članova iza
    /// prvog, podnizova ima po jedan za svaki broj koraka od dva naviše.
    #[test]
    fn longest() {
        let nums: Vec<i32> = (0..1_000).map(|i| 5 - 3 * i).collect();
        let expected: i32 = (0..1_000)
            .flat_map(|first| (1..1_000).map(move |k| ((999 - first) / k - 1).max(0)))
            .sum();
        assert_eq!(
            step_maps::number_of_arithmetic_slices(nums.clone()),
            expected
        );
        assert_eq!(value_table::number_of_arithmetic_slices(nums), expected);

        let mut random = Random(0xD1B5_4A32_D192_ED03);
        for top in [400, 1_000, 1 << 31] {
            let nums: Vec<i32> = (0..1_000)
                .map(|_| (random.below(top) as i64 - top as i64 / 2) as i32)
                .collect();
            assert_eq!(
                step_maps::number_of_arithmetic_slices(nums.clone()),
                value_table::number_of_arithmetic_slices(nums)
            );
        }
    }
}
