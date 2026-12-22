//! LeetCode 179: Largest Number.
//! https://leetcode.com/problems/largest-number/
//!
//! Dat je niz nenegativnih celih brojeva, od 1 do 100 njih, svaki do 10^9.
//! Poređaj ih tako da spojeni daju najveći mogući broj i vrati ga kao tekst.

pub mod join_as_number;
pub mod join_as_text;
pub mod permutations;
pub mod repeating_key;

pub type Solver = fn(Vec<i32>) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("permutations", permutations::largest_number),
    ("join_as_text", join_as_text::largest_number),
    ("join_as_number", join_as_number::largest_number),
    ("repeating_key", repeating_key::largest_number),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Isprobavanje svih redosleda se preskače iznad 7 brojeva.
    fn check(nums: &[i32], expected: &str) {
        for (name, solve) in SOLUTIONS {
            if name != "permutations" || nums.len() <= 7 {
                assert_eq!(solve(nums.to_vec()), expected, "{name}: {nums:?}");
            }
        }
    }

    struct Random(u64);

    impl Random {
        fn below(&mut self, limit: u64) -> u64 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 11) % limit
        }

        /// Prvo dužina pa cifre, da kratki brojevi ne budu retki.
        fn number(&mut self, digits: u64, kinds: u64) -> i32 {
            let len = 1 + self.below(digits);
            (0..len).fold(0, |n, _| n * 10 + self.below(kinds) as i32)
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[10, 2], "210");
        check(&[3, 30, 34, 5, 9], "9534330");
    }

    /// Ni brojčani ni azbučni redosled ovde ne daju najveći zapis.
    #[test]
    fn common_prefixes() {
        check(&[3, 30, 34], "34330");
        check(&[3, 34, 332, 330], "343332330");
        check(&[12, 121], "12121");
        check(&[8308, 8308, 830], "83088308830");
        check(&[432, 43243], "43243432");
    }

    #[test]
    fn zeros() {
        check(&[0], "0");
        check(&[0, 0, 0], "0");
        check(&[0, 1, 0], "100");
        check(&[10, 0, 100], "101000");
    }

    /// Najveći spoj ima 20 cifara i ne staje u `i64`.
    #[test]
    fn largest_values() {
        let billion = 1_000_000_000;
        check(&[billion, 999_999_999], "9999999991000000000");
        check(&[billion, billion], "10000000001000000000");
        check(&[billion, 100_000_000, 10], "101000000001000000000");
    }

    /// Mali brojevi sa malo različitih cifara: puno jednakih početaka.
    #[test]
    fn random_small_against_every_order() {
        let mut random = Random(0x9E37_79B9_7F4A_7C15);
        for _ in 0..3_000 {
            let count = 1 + random.below(6);
            let kinds = 2 + random.below(9);
            let nums: Vec<i32> = (0..count).map(|_| random.number(5, kinds)).collect();
            check(&nums, &permutations::largest_number(nums.clone()));
        }
    }

    #[test]
    fn random_large_agree() {
        let mut random = Random(0x2545_F491_4F6C_DD1D);
        for round in 0..2_000 {
            let kinds = 1 + round % 10;
            let nums: Vec<i32> = (0..100).map(|_| random.number(9, kinds)).collect();
            check(&nums, &join_as_text::largest_number(nums.clone()));
        }
    }

    /// Ključ i spoj moraju da se slože za svaki par, i kad se početak
    /// poklapa sve do poslednje cifre.
    #[test]
    fn close_pairs_agree() {
        let mut random = Random(0xD1B5_4A32_D192_ED03);
        for _ in 0..50_000 {
            let long = random.number(9, 10).max(1);
            let short = long / 10_i32.pow(1 + random.below(4) as u32);
            for near in [short, short + 1, long + 1] {
                check(
                    &[long, near],
                    &permutations::largest_number(vec![long, near]),
                );
            }
        }
    }
}
