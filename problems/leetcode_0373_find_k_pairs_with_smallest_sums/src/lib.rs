//! LeetCode 373: Find K Pairs with Smallest Sums.
//! https://leetcode.com/problems/find-k-pairs-with-smallest-sums/
//!
//! Od svih parova (broj iz prvog, broj iz drugog uređenog niza) vrati k sa
//! najmanjim zbirom. Nizovi imaju do 10^5 brojeva između -10^9 i 10^9, a k je
//! do 10^4. Kad je više parova sa istim zbirom, svejedno je koji se vrati.

pub mod brute_force;
pub mod candidates;
pub mod heap;
pub mod sum_search;

pub type Solution = fn(Vec<i32>, Vec<i32>, i32) -> Vec<Vec<i32>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("brute_force", brute_force::k_smallest_pairs),
    ("candidates", candidates::k_smallest_pairs),
    ("heap", heap::k_smallest_pairs),
    ("sum_search", sum_search::k_smallest_pairs),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashMap;

    fn sums(pairs: &[Vec<i32>]) -> Vec<i64> {
        let sum = |p: &Vec<i32>| i64::from(p[0]) + i64::from(p[1]);
        pairs.iter().map(sum).collect()
    }

    fn times(values: &[i32]) -> HashMap<i32, usize> {
        let mut times = HashMap::new();
        for &v in values {
            *times.entry(v).or_default() += 1;
        }
        times
    }

    /// Ne poredi se sa jednim odgovorom, nego se proverava osobina: zbirovi su
    /// baš `expected`, rastu, i nijedan par nije uzet više puta nego što
    /// postoji.
    fn check_one(
        name: &str,
        solve: Solution,
        nums1: &[i32],
        nums2: &[i32],
        k: i32,
        expected: &[i64],
    ) {
        let pairs = solve(nums1.to_vec(), nums2.to_vec(), k);
        assert!(pairs.iter().all(|p| p.len() == 2), "{name}");
        assert!(sums(&pairs) == expected, "{name}: k = {k}");
        let (first, second) = (times(nums1), times(nums2));
        let mut used: HashMap<&[i32], usize> = HashMap::new();
        for pair in &pairs {
            *used.entry(pair).or_default() += 1;
        }
        for (pair, count) in used {
            let exist = first.get(&pair[0]).unwrap_or(&0) * second.get(&pair[1]).unwrap_or(&0);
            assert!(count <= exist, "{name}: {pair:?} uzet {count} puta");
        }
    }

    fn check(nums1: &[i32], nums2: &[i32], k: i32) {
        let mut all: Vec<i64> = nums1
            .iter()
            .flat_map(|&a| nums2.iter().map(move |&b| i64::from(a) + i64::from(b)))
            .collect();
        all.sort_unstable();
        all.truncate(k as usize);
        for (name, solve) in SOLUTIONS {
            check_one(name, solve, nums1, nums2, k, &all);
        }
    }

    #[test]
    fn leetcode_examples() {
        for (_, solve) in SOLUTIONS {
            // ovde su zbirovi različiti, pa je odgovor samo jedan
            let answer = solve(vec![1, 7, 11], vec![2, 4, 6], 3);
            assert_eq!(answer, [[1, 2], [1, 4], [1, 6]]);
            let answer = solve(vec![1, 1, 2], vec![1, 2, 3], 2);
            assert_eq!(answer, [[1, 1], [1, 1]]);
        }
        check(&[1, 7, 11], &[2, 4, 6], 3);
        check(&[1, 1, 2], &[1, 2, 3], 2);
        check(&[1, 2], &[3], 3);
    }

    #[test]
    fn more_than_all_pairs() {
        check(&[5], &[-5], 1);
        check(&[5], &[-5], 10_000);
        check(&[1, 2, 3], &[4, 5], 6);
        check(&[1, 2, 3], &[4, 5], 7);
    }

    #[test]
    fn equal_numbers() {
        for k in 1..=17 {
            check(&[3; 4], &[7; 4], k);
            check(&[0, 0, 0, 1], &[-1, 0, 0, 0], k);
        }
    }

    /// Zadatak ovo ne daje, ali zbir ovde ne staje u i32.
    #[test]
    fn beyond_i32() {
        let edges = [i32::MIN, i32::MIN, -1, 0, i32::MAX, i32::MAX];
        for k in 1..=37 {
            check(&edges, &edges, k);
        }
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
        for _ in 0..20_000 {
            let span = [2, 6, 40, 2_000_000_001][below(4) as usize];
            let mut side = || {
                let mut nums: Vec<i32> = (0..1 + below(12))
                    .map(|_| (below(span) as i64 - (span / 2) as i64) as i32)
                    .collect();
                nums.sort_unstable();
                nums
            };
            let (nums1, nums2) = (side(), side());
            let k = 1 + below((nums1.len() * nums2.len()) as u64 + 3) as i32;
            check(&nums1, &nums2, k);
        }
    }

    /// Najduži nizovi i najveće k. Gruba sila bi pravila 10^10 parova, pa se
    /// ostala rešenja proveravaju na početku nizova, gde je ona još moguća.
    #[test]
    fn largest() {
        let long = |step: i32| -> Vec<i32> {
            (0..100_000)
                .map(|i| -1_000_000_000 + i / 3 * step)
                .collect()
        };
        for (step1, step2) in [(1, 1), (0, 0), (1, 60_000), (60_000, 1), (7, 13)] {
            let (nums1, nums2) = (long(step1), long(step2));
            // ispred para (i, j) je (i + 1)(j + 1) - 1 parova
            let mut all = Vec::new();
            for (i, &a) in nums1.iter().enumerate().take(10_000) {
                for &b in &nums2[..10_000 / (i + 1)] {
                    all.push(i64::from(a) + i64::from(b));
                }
            }
            all.sort_unstable();
            all.truncate(10_000);
            for (name, solve) in &SOLUTIONS[1..] {
                check_one(name, *solve, &nums1, &nums2, 10_000, &all);
            }
        }
    }
}
