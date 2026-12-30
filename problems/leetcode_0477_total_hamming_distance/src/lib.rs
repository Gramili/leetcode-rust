//! LeetCode 477: Total Hamming Distance.
//! https://leetcode.com/problems/total-hamming-distance/
//!
//! Za svaki par brojeva iz niza se prebroji na koliko mesta se razlikuju
//! njihovi binarni zapisi. Vrati zbir za sve parove. Niz ima od 1 do 10^4
//! brojeva od 0 do 10^9, a odgovor staje u 32 bita.

pub mod all_pairs;
pub mod bit_counts;
pub mod packed_counts;

pub type Solution = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("all_pairs", all_pairs::total_hamming_distance),
    ("bit_counts", bit_counts::total_hamming_distance),
    ("packed_counts", packed_counts::total_hamming_distance),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            let shown = &nums[..nums.len().min(20)];
            assert_eq!(solve(nums.to_vec()), expected, "{name}: {shown:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[4, 14, 2], 6);
        check(&[4, 14, 4], 4);
    }

    #[test]
    fn borders() {
        check(&[0], 0);
        check(&[1_000_000_000], 0);
        check(&[7, 7, 7, 7], 0);
        check(&[0, 1_000_000_000], 1_000_000_000_i32.count_ones() as i32);
        // na svih 30 mesta razlika: 2^30 - 1 je veće od 10^9, pa se
        // jedinice dele na dva broja
        check(&[0, 536_870_911, 536_870_912], 29 + 1 + 30);
    }

    /// Brojač od osam bita: 255 staje, 256 bi bilo nula sa prenosom.
    #[test]
    fn full_groups() {
        for ones in [254, 255, 256, 257, 510, 511] {
            let mut nums = vec![0x2101_0101; ones];
            nums.push(0);
            // pet jedinica u broju, i svaka se razlikuje samo od nule
            check(&nums, 5 * ones as i32);
        }
    }

    /// Uzor: zapisi kao tekst, znak po znak, uz zbir od 64 bita.
    fn expected(nums: &[i32]) -> i64 {
        let texts: Vec<Vec<u8>> = nums
            .iter()
            .map(|x| format!("{x:032b}").into_bytes())
            .collect();
        let mut total = 0;
        for (i, a) in texts.iter().enumerate() {
            for b in &texts[..i] {
                total += a.iter().zip(b).filter(|(p, q)| p != q).count() as i64;
            }
        }
        total
    }

    struct Rng(u64);
    impl Rng {
        fn below(&mut self, limit: u64) -> u64 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 20) % limit
        }
    }

    #[test]
    fn random() {
        let mut rng = Rng(0x9E37_79B9_7F4A_7C15);
        for round in 0..3_000 {
            let n = 1 + rng.below(if round % 100 == 0 { 600 } else { 12 });
            let top = [2, 16, 1_000, 1_000_000_001][rng.below(4) as usize];
            let nums: Vec<i32> = (0..n).map(|_| rng.below(top) as i32).collect();
            check(&nums, expected(&nums) as i32);
        }
    }

    /// Najveći niz i najveći mogući odgovor: na svih 30 mesta pola nula.
    #[test]
    fn largest() {
        // 10^9 i 73.741.823 zajedno imaju jedinicu na svakom od 30 mesta,
        // i to samo jednu
        let (a, b) = (1_000_000_000, 73_741_823);
        assert_eq!((a ^ b, a & b), ((1 << 30) - 1, 0));
        let nums: Vec<i32> = (0..10_000)
            .map(|i| if i % 2 == 0 { a } else { b })
            .collect();
        let want = 30 * 5_000 * 5_000;
        assert_eq!(bit_counts::total_hamming_distance(nums.clone()), want);
        assert_eq!(packed_counts::total_hamming_distance(nums.clone()), want);
        // U razvojnoj verziji 50 miliona parova traje, ali jednom prođe.
        assert_eq!(all_pairs::total_hamming_distance(nums), want);
    }
}
