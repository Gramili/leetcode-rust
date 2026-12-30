//! LeetCode 347: Top K Frequent Elements.
//! https://leetcode.com/problems/top-k-frequent-elements/
//!
//! Vrati k brojeva koji se u nizu najčešće javljaju, bilo kojim redom.
//! Dužina je od 1 do 10⁵, vrednosti od −10⁴ do 10⁴, k je od 1 do broja
//! različitih vrednosti, a odgovor je jedinstven.

pub mod buckets;
pub mod count_twice;
pub mod min_heap;
pub mod quickselect;
pub mod sorting;

pub type Solution = fn(Vec<i32>, i32) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 5] = [
    ("sorting", sorting::top_k_frequent),
    ("min_heap", min_heap::top_k_frequent),
    ("buckets", buckets::top_k_frequent),
    ("quickselect", quickselect::top_k_frequent),
    ("count_twice", count_twice::top_k_frequent),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::BTreeMap;

    /// Red u odgovoru nije važan, pa se poredi uređen.
    fn check(nums: &[i32], k: i32, expected: &[i32]) {
        let mut expected = expected.to_vec();
        expected.sort_unstable();
        for (name, solve) in SOLUTIONS {
            let mut got = solve(nums.to_vec(), k);
            got.sort_unstable();
            assert!(got == expected, "{name}: k = {k}, {} brojeva", nums.len());
        }
    }

    /// Uzor: svi brojevi od najčešćeg naniže, i sva k sa jedinstvenim
    /// odgovorom. k je dozvoljeno kad je k-ti strogo češći od sledećeg.
    fn ranked(nums: &[i32]) -> (Vec<i32>, Vec<usize>) {
        let mut count = BTreeMap::new();
        for &x in nums {
            *count.entry(x).or_insert(0) += 1;
        }
        let mut all: Vec<(i32, i32)> = count.into_iter().collect();
        all.sort_by_key(|&(_, times)| -times);
        let allowed = (1..=all.len())
            .filter(|&k| k == all.len() || all[k - 1].1 > all[k].1)
            .collect();
        (all.into_iter().map(|(x, _)| x).collect(), allowed)
    }

    fn check_all_k(nums: &[i32]) {
        let (order, allowed) = ranked(nums);
        for k in allowed {
            check(nums, k as i32, &order[..k]);
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 1, 1, 2, 2, 3], 2, &[1, 2]);
        check(&[1], 1, &[1]);
        check(&[1, 2, 1, 2, 1, 2, 3, 1, 3, 2], 2, &[1, 2]);
    }

    /// Kad su svi različiti, jedini jedinstven odgovor je k = n.
    #[test]
    fn all_different() {
        let nums = [5, -3, 0, 10_000, -10_000, 7];
        assert_eq!(ranked(&nums).1, [6]);
        check(&nums, 6, &nums);
    }

    #[test]
    fn k_is_number_of_different() {
        check(&[4, 4, 4, 9, 9, 1], 3, &[1, 4, 9]);
        check(&[2, 2, 8, 8], 2, &[2, 8]);
        check(&[-6; 50], 1, &[-6]);
    }

    /// Najčešći nije ni najveći ni najmanji, a jednaki nisu susedni.
    #[test]
    fn frequency_is_not_size() {
        check(&[9, -4, 2, -4, 9, -4, 1], 1, &[-4]);
        check(&[9, -4, 2, -4, 9, -4, 1], 2, &[-4, 9]);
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
        for _ in 0..1_500 {
            let (n, spread) = (1 + below(40), 1 + below(12));
            let nums: Vec<i32> = (0..n).map(|_| (below(spread) as i32 - 5) * 1_000).collect();
            check_all_k(&nums);
        }
    }

    /// Najduži niz: sve vrednosti iz opsega, i samo jedna vrednost.
    #[test]
    fn longest() {
        let all: Vec<i32> = (0..100_000).map(|i| i % 20_001 - 10_000).collect();
        let (order, allowed) = ranked(&all);
        for &k in &allowed {
            check(&all, k as i32, &order[..k]);
        }
        // prvih 19.996 se javlja pet puta, ostalih pet četiri puta
        assert_eq!(allowed, [19_996, 20_001]);
        check(&[10_000; 100_000], 1, &[10_000]);
    }
}
