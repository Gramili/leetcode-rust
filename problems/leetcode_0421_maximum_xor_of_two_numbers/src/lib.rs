//! LeetCode 421: Maximum XOR of Two Numbers in an Array.
//! https://leetcode.com/problems/maximum-xor-of-two-numbers-in-an-array/
//!
//! Vrati najveći XOR dva broja iz niza; broj sme i sam sa sobom. Niz ima
//! od 1 do 2 · 10^5 brojeva, svaki od 0 do 2^31 - 1.

pub mod bit_trie;
pub mod brute_force;
pub mod prefix_set;
pub mod sorted_halves;

pub type Solution = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("brute_force", brute_force::find_maximum_xor),
    ("bit_trie", bit_trie::find_maximum_xor),
    ("prefix_set", prefix_set::find_maximum_xor),
    ("sorted_halves", sorted_halves::find_maximum_xor),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            let few = &nums[..nums.len().min(10)];
            assert_eq!(solve(nums.to_vec()), expected, "{name}: {few:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[3, 10, 5, 25, 2, 8], 28);
        check(&[14, 70, 53, 83, 49, 91, 36, 80, 92, 51, 66, 70], 127);
    }

    /// Jedan broj, i svi jednaki: razlike nema ni u jednom bitu.
    #[test]
    fn nothing_differs() {
        check(&[0], 0);
        check(&[7], 0);
        check(&[i32::MAX], 0);
        check(&[0, 0, 0], 0);
        check(&[i32::MAX; 5], 0);
        check(&[1 << 30; 4], 0);
    }

    /// Mali brojevi počinju dugim nizom nula, a nula je i sama broj.
    #[test]
    fn leading_zeros() {
        check(&[0, 1], 1);
        check(&[2, 4], 6);
        check(&[1, 2, 3], 3);
        check(&[0, i32::MAX], i32::MAX);
        check(&[0, 0, 5], 5);
        check(&[i32::MAX - 1, i32::MAX], 1);
        check(&[1 << 30, 1], (1 << 30) + 1);
    }

    /// Najveći broj ne mora da bude u najboljem paru: 8 ^ 7 = 15.
    #[test]
    fn largest_is_not_in_the_pair() {
        check(&[12, 8, 7], 15);
        check(&[13, 10, 5, 4], 15);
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

    /// Po definiciji, u u64 i sa svim parovima (i, j).
    fn by_definition(nums: &[i32]) -> i32 {
        let all = nums.iter().flat_map(|&a| nums.iter().map(move |&b| a ^ b));
        all.max().unwrap()
    }

    #[test]
    fn random_against_definition() {
        let mut random = Random(0x9E37_79B9_7F4A_7C15);
        for round in 0..20_000 {
            let n = 1 + random.below(14) as usize;
            let bits = 1 + round % 31;
            // zajednički početak, pa se razlikuju samo niži bitovi
            let shared = if round % 3 == 0 {
                (random.below(1 << 31) >> bits << bits) as i32
            } else {
                0
            };
            let nums: Vec<i32> = (0..n)
                .map(|_| shared | random.below(1 << bits) as i32)
                .collect();
            check(&nums, by_definition(&nums));
        }
    }

    /// Najduži niz: slučajan, i onaj gde svaki broj ima svoj dopunski, pa
    /// uređenom nizu svi parovi isečaka ostaju do kraja.
    #[test]
    fn longest() {
        let mut random = Random(42);
        let any: Vec<i32> = (0..200_000).map(|_| random.below(1 << 31) as i32).collect();
        let expected = bit_trie::find_maximum_xor(any.clone());
        assert_eq!(prefix_set::find_maximum_xor(any.clone()), expected);
        assert_eq!(sorted_halves::find_maximum_xor(any.clone()), expected);

        let both: Vec<i32> = any[..20_000]
            .iter()
            .flat_map(|&x| [x, i32::MAX ^ x])
            .collect();
        for (name, solve) in &SOLUTIONS[1..] {
            assert_eq!(solve(both.clone()), i32::MAX, "{name}");
            assert_eq!(solve(vec![9; 20_000]), 0, "{name}");
        }
    }
}
