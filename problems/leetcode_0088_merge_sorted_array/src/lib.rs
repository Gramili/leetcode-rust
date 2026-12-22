//! LeetCode 88: Merge Sorted Array.
//! https://leetcode.com/problems/merge-sorted-array/
//!
//! `nums1` ima m uređenih brojeva i iza njih n praznih mesta, a `nums2` ima
//! n uređenih brojeva. Spoji ih u `nums1`, bez vraćanja vrednosti.

// LeetCode zadaje potpis sa `&mut Vec`, iako bi isečak bio dovoljan.
#![allow(clippy::ptr_arg)]

pub mod append_and_sort;
pub mod copy_first;
pub mod from_end;
pub mod insert_each;

pub type Solver = fn(&mut Vec<i32>, i32, &mut Vec<i32>, i32);

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("append_and_sort", append_and_sort::merge),
    ("insert_each", insert_each::merge),
    ("copy_first", copy_first::merge),
    ("from_end", from_end::merge),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(a: &[i32], b: &[i32]) {
        let mut expected = [a, b].concat();
        expected.sort();
        for (name, solve) in SOLUTIONS {
            let mut nums1 = [a, &vec![0; b.len()]].concat();
            let mut nums2 = b.to_vec();
            solve(&mut nums1, a.len() as i32, &mut nums2, b.len() as i32);
            assert_eq!(nums1, expected, "{name}: {a:?} + {b:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 3], &[2, 5, 6]);
        check(&[1], &[]);
        check(&[], &[1]);
    }

    #[test]
    fn one_array_entirely_first() {
        check(&[1, 2, 3], &[4, 5]);
        check(&[4, 5], &[1, 2, 3]);
        check(&[9], &[1, 2, 3, 4]);
    }

    /// Nule su prave vrednosti, a ne samo prazna mesta.
    #[test]
    fn zeros_and_negatives() {
        check(&[-3, 0, 0], &[-1, 0, 2]);
        check(&[-5, -4], &[-3, -2]);
        check(&[0, 0], &[0, 0, 0]);
    }

    #[test]
    fn extreme_values() {
        check(&[i32::MIN, 0, i32::MAX], &[i32::MIN, i32::MAX]);
        check(&[-1_000_000_000; 200], &[1_000_000_000; 200]);
        check(&[1_000_000_000; 200], &[-1_000_000_000; 200]);
    }

    /// Svi parovi uređenih nizova do dužine 5 sa brojevima 0, 1, 2.
    #[test]
    fn every_small_pair() {
        let mut arrays = Vec::new();
        for zeros in 0..=5 {
            for ones in 0..=5 - zeros {
                for twos in 0..=5 - zeros - ones {
                    arrays.push([vec![0; zeros], vec![1; ones], vec![2; twos]].concat());
                }
            }
        }
        for a in &arrays {
            for b in &arrays {
                check(a, b);
            }
        }
    }

    #[test]
    fn random_lengths() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |n: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state % n
        };
        for _ in 0..3_000 {
            let range = 1 + next(300);
            let mut make = || {
                let mut v: Vec<i32> = (0..next(60))
                    .map(|_| next(2 * range + 1) as i32 - range as i32)
                    .collect();
                v.sort_unstable();
                v
            };
            let (a, b) = (make(), make());
            check(&a, &b);
        }
    }
}
