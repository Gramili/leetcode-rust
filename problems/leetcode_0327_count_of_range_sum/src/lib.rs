//! LeetCode 327: Count of Range Sum.
//! https://leetcode.com/problems/count-of-range-sum/
//!
//! Prebroj neprekidne delove niza čiji je zbir u opsegu [lower, upper], sa
//! oba kraja. Niz ima od 1 do 10^5 brojeva, bilo kojih 32-bitnih; granice su
//! od -10^5 do 10^5, lower <= upper, a odgovor sigurno staje u 32 bita.

pub mod brute_force;
pub mod fenwick;
pub mod merge_sort;
pub mod sorted_list;

pub type Solution = fn(Vec<i32>, i32, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("brute_force", brute_force::count_range_sum),
    ("sorted_list", sorted_list::count_range_sum),
    ("fenwick", fenwick::count_range_sum),
    ("merge_sort", merge_sort::count_range_sum),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], lower: i32, upper: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            let got = solve(nums.to_vec(), lower, upper);
            assert_eq!(got, expected, "{name}: {nums:?}, {lower}..={upper}");
        }
    }

    /// Uzor drugim putem: svaki deo se sabere iznova, po dužinama.
    fn expected(nums: &[i32], lower: i32, upper: i32) -> i32 {
        let good = |part: &&[i32]| {
            let sum: i128 = part.iter().map(|&x| i128::from(x)).sum();
            i128::from(lower) <= sum && sum <= i128::from(upper)
        };
        (1..=nums.len())
            .map(|n| nums.windows(n).filter(good).count())
            .sum::<usize>() as i32
    }

    #[test]
    fn leetcode_examples() {
        check(&[-2, 5, -1], -2, 2, 3);
        check(&[0], 0, 0, 1);
    }

    #[test]
    fn borders() {
        check(&[], 0, 0, 0);
        check(&[1], 0, 0, 0);
        check(&[1], 1, 1, 1);
        // svi delovi: 9 · 10 / 2
        check(&[0; 9], 0, 0, 45);
        check(&[0; 9], 1, 5, 0);
        // oba kraja opsega se računaju
        check(&[1, 2, 3], 3, 5, 3);
        check(&[-3, 3, -3], -3, 3, 6);
    }

    /// Zbirovi daleko van 32 bita.
    #[test]
    fn large_numbers() {
        check(&[i32::MIN, i32::MIN, i32::MAX], -100_000, 100_000, 1);
        check(&[i32::MAX, i32::MAX, i32::MIN, i32::MIN], -2, 2, 2);
        let nums = [i32::MAX; 1_000];
        check(&nums, -100_000, 100_000, 0);
        let nums: Vec<i32> = (0..1_000)
            .map(|i| if i % 2 == 0 { i32::MIN } else { i32::MAX })
            .collect();
        check(&nums, -100_000, 100_000, expected(&nums, -100_000, 100_000));
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for round in 0..20_000 {
            let top = [1, 5, 1_000, 1 << 31][round % 4];
            let mut pick = || (below(2 * top) as i64 - top as i64) as i32;
            // svaka dužina do 40, da se prođe svaki oblik poslednjeg bloka
            let nums: Vec<i32> = (0..1 + round % 40).map(|_| pick()).collect();
            let limit = top.min(50_000) as i32 * 2;
            let (a, b) = (pick() % (limit + 1), pick() % (limit + 1));
            let (lower, upper) = (a.min(b), a.max(b));
            check(&nums, lower, upper, expected(&nums, lower, upper));
        }
    }

    /// Najduži niz; odgovor mora da stane u 32 bita.
    #[test]
    fn longest() {
        let n = 100_000;
        let run = |nums: &[i32], lower, upper, answer: Option<i32>| {
            let answer =
                answer.unwrap_or_else(|| merge_sort::count_range_sum(nums.to_vec(), lower, upper));
            for (name, solve) in SOLUTIONS {
                // u testovima bez optimizacije je kvadratno predugo
                if name != "brute_force" {
                    assert_eq!(solve(nums.to_vec(), lower, upper), answer, "{name}");
                }
            }
        };
        // samo pojedinačni brojevi imaju zbir 1
        run(&vec![1; n], 1, 1, Some(100_000));
        // delovi dužine od 1 do 1000
        run(&vec![-1; n], -1_000, -1, Some(99_500_500));
        run(&vec![i32::MAX; n], -100_000, 100_000, Some(0));
        let mixed: Vec<i32> = (0..n as i64)
            .map(|i| (i * 7_919 % 20_001) as i32 - 10_000)
            .collect();
        run(&mixed, -5_000, 5_000, None);
    }
}
