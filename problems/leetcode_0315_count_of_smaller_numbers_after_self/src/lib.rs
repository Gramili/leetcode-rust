//! LeetCode 315: Count of Smaller Numbers After Self.
//! https://leetcode.com/problems/count-of-smaller-numbers-after-self/
//!
//! Za svaki broj niza vrati koliko je brojeva desno od njega strogo manje.
//! Niz ima od 1 do 10^5 brojeva, svaki od -10^4 do 10^4.

pub mod brute_force;
pub mod fenwick;
pub mod merge_sort;
pub mod sorted_list;

pub type Solution = fn(Vec<i32>) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("brute_force", brute_force::count_smaller),
    ("sorted_list", sorted_list::count_smaller),
    ("merge_sort", merge_sort::count_smaller),
    ("fenwick", fenwick::count_smaller),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec()), expected, "{name}: {nums:?}");
        }
    }

    /// Uzor drugim putem: za svaku vrednost se pamti koliko je viđena,
    /// pa se sabere sve ispod.
    fn expected(nums: &[i32]) -> Vec<i32> {
        let mut seen = std::collections::BTreeMap::new();
        let mut out = Vec::new();
        for &x in nums.iter().rev() {
            out.push(seen.range(..x).map(|(_, count)| *count).sum());
            *seen.entry(x).or_insert(0) += 1;
        }
        out.reverse();
        out
    }

    #[test]
    fn leetcode_examples() {
        check(&[5, 2, 6, 1], &[2, 1, 1, 0]);
        check(&[-1], &[0]);
        check(&[-1, -1], &[0, 0]);
    }

    #[test]
    fn equal_numbers_do_not_count() {
        check(&[2, 2, 1, 2, 2], &[1, 1, 0, 0, 0]);
        check(&[7; 9], &[0; 9]);
        check(&[5, 2, 6, 1, 2, 5], &[3, 1, 3, 0, 0, 0]);
    }

    #[test]
    fn borders() {
        check(&[], &[]);
        check(&[-10_000, 10_000], &[0, 0]);
        check(&[10_000, -10_000], &[1, 0]);
        check(&[10_000, 0, -10_000, 0, 10_000], &[3, 1, 0, 0, 0]);
    }

    /// Sve dužine do 40, da se prođe svaki oblik poslednjeg bloka.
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
            let top = [2, 5, 30, 10_000][round % 4];
            let nums: Vec<i32> = (0..1 + round % 40)
                .map(|_| below(2 * top + 1) as i32 - top as i32)
                .collect();
            check(&nums, &expected(&nums));
        }
    }

    /// Najduži niz, i to onaj sa najviše mogućih parova.
    #[test]
    fn longest() {
        let n = 100_000;
        let falling: Vec<i32> = (0..n).map(|i| 10_000 - i / 5).collect();
        // ispod vrednosti v je sve iza njene petorke
        let answer: Vec<i32> = (0..n).map(|i| n - 5 * (i / 5 + 1)).collect();
        let rising: Vec<i32> = falling.iter().rev().copied().collect();
        let mixed: Vec<i32> = (0..n)
            .map(|i| (i64::from(i) * 7_919 % 20_001) as i32 - 10_000)
            .collect();
        let sample = merge_sort::count_smaller(mixed.clone());
        for (name, solve) in &SOLUTIONS[1..] {
            assert_eq!(solve(falling.clone()), answer, "{name}");
            assert_eq!(solve(rising.clone()), vec![0; n as usize], "{name}");
            assert_eq!(solve(mixed.clone()), sample, "{name}");
        }
    }
}
