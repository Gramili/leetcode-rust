//! LeetCode 260: Single Number III.
//! https://leetcode.com/problems/single-number-iii/
//!
//! Svaki broj u nizu se javlja tačno dvaput, osim dva koja se javljaju po
//! jednom. Vrati ta dva, u bilo kom redosledu, u linearnom vremenu i sa
//! stalnom dodatnom memorijom.

pub mod hash_set;
pub mod sorting;
pub mod xor_split;

pub type Solver = fn(Vec<i32>) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("hash_set", hash_set::single_number),
    ("sorting", sorting::single_number),
    ("xor_split", xor_split::single_number),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Redosled dva broja nije zadat, pa se porede uređeni.
    fn check(nums: &[i32], mut expected: [i32; 2]) {
        expected.sort_unstable();
        for (name, solve) in SOLUTIONS {
            let mut got = solve(nums.to_vec());
            got.sort_unstable();
            assert_eq!(got, expected, "{name}: {nums:?}");
        }
    }

    /// Jednostavan generator, da testovi ne zavise od paketa sa strane.
    fn rng(seed: u64) -> impl FnMut() -> u64 {
        let mut state = seed | 1;
        move || {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state >> 16
        }
    }

    /// `pairs` parova i dva usamljena broja, izmešano. Vrednosti su iz
    /// celog opsega i32 kad je `range` nula, inače iz [-range, range].
    fn shuffled(pairs: usize, range: i64, seed: u64) -> (Vec<i32>, [i32; 2]) {
        let mut next = rng(seed);
        let mut seen = std::collections::HashSet::new();
        let mut values = Vec::new();
        while values.len() < pairs + 2 {
            let r = next();
            let x = if range == 0 {
                r as i32
            } else {
                (r % (2 * range as u64 + 1)) as i32 - range as i32
            };
            if seen.insert(x) {
                values.push(x);
            }
        }
        let singles = [values[0], values[1]];
        let mut nums = values.clone();
        nums.extend(&values[2..]);
        for i in (1..nums.len()).rev() {
            nums.swap(i, (next() % (i as u64 + 1)) as usize);
        }
        (nums, singles)
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 1, 3, 2, 5], [3, 5]);
        check(&[-1, 0], [-1, 0]);
        check(&[0, 1], [0, 1]);
    }

    /// Dva broja se razlikuju samo u znaku, pa je njihov XOR baš i32::MIN.
    #[test]
    fn only_the_sign_bit_differs() {
        assert_eq!(5 ^ -2_147_483_643, i32::MIN);
        assert_eq!(i32::MIN.checked_neg(), None);
        check(&[0, i32::MIN], [0, i32::MIN]);
        check(&[-1, i32::MAX], [-1, i32::MAX]);
        check(&[7, 5, 7, 5 ^ i32::MIN], [5, -2_147_483_643]);
    }

    #[test]
    fn extremes_and_zero() {
        check(&[i32::MIN, i32::MAX], [i32::MIN, i32::MAX]);
        check(&[i32::MIN, 3, i32::MIN, -3], [3, -3]);
        check(&[0, 4, 4, 8], [0, 8]);
        check(&[0, 0, -2, -1], [-2, -1]);
    }

    #[test]
    fn singles_at_each_end() {
        check(&[9, 1, 1, 2, 2, 7], [7, 9]);
        check(&[1, 1, 2, 2, 7, 9], [7, 9]);
        check(&[7, 9, 1, 2, 1, 2], [7, 9]);
    }

    #[test]
    fn largest_input() {
        let (nums, singles) = shuffled(14_999, 0, 11);
        assert_eq!(nums.len(), 30_000);
        check(&nums, singles);
    }

    #[test]
    fn random_inputs_agree() {
        for seed in 1..2_000 {
            let range = if seed % 3 == 0 { 0 } else { 40 };
            let (nums, singles) = shuffled(seed as usize % 30, range, seed);
            check(&nums, singles);
        }
    }
}
