//! LeetCode 228: Summary Ranges.
//! https://leetcode.com/problems/summary-ranges/
//!
//! Dat je uređen niz različitih celih brojeva. Vrati najkraći spisak
//! opsega koji pokrivaju tačno te brojeve: „a->b“ kad opseg ima više
//! brojeva, a samo „a“ kad ima jedan. Dužina je od 0 do 20, a brojevi su
//! bilo koji i32.

pub mod gallop;
pub mod key_groups;
pub mod walk;

pub type Solution = fn(Vec<i32>) -> Vec<String>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("walk", walk::summary_ranges),
    ("key_groups", key_groups::summary_ranges),
    ("gallop", gallop::summary_ranges),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::BTreeSet;

    fn check(nums: &[i32], expected: &[&str]) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec()), expected, "{name}: {nums:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[0, 1, 2, 4, 5, 7], &["0->2", "4->5", "7"]);
        check(&[0, 2, 3, 4, 6, 8, 9], &["0", "2->4", "6", "8->9"]);
    }

    #[test]
    fn edges() {
        check(&[], &[]);
        check(&[5], &["5"]);
        check(&[5, 6], &["5->6"]);
        check(&[5, 7], &["5", "7"]);
        // Kroz nulu, i poslednji opseg duži od jednog.
        check(
            &[-2, -1, 0, 1, 2, 3, 4, 5, 7, 10, 11],
            &["-2->5", "7", "10->11"],
        );
    }

    #[test]
    fn extreme_values() {
        check(&[i32::MIN, i32::MAX], &["-2147483648", "2147483647"]);
        check(
            &[i32::MIN, i32::MIN + 1, i32::MAX - 1, i32::MAX],
            &["-2147483648->-2147483647", "2147483646->2147483647"],
        );
        check(
            &[i32::MIN, 0, i32::MAX],
            &["-2147483648", "0", "2147483647"],
        );
    }

    #[test]
    fn long_ranges() {
        // Sve dužine oko stepena dvojke, gde skokovi menjaju korak.
        for len in 1..70 {
            let mut nums: Vec<i32> = (-3..-3 + len).collect();
            let end = -4 + len;
            let first = if len == 1 {
                "-3".to_string()
            } else {
                format!("-3->{end}")
            };
            check(&nums, &[&first]);
            nums.push(end + 2);
            check(&nums, &[&first, &(end + 2).to_string()]);
        }
    }

    #[test]
    fn random_against_definition() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = move |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..3_000 {
            let span = 1 + next(40);
            let set: BTreeSet<i32> = (0..next(21)).map(|_| next(span) as i32 - 15).collect();
            // Početak opsega nema prethodnika, kraj nema sledbenika u skupu.
            let firsts = set.iter().filter(|&&x| !set.contains(&(x - 1)));
            let lasts = set.iter().filter(|&&x| !set.contains(&(x + 1)));
            let expected: Vec<String> = firsts
                .zip(lasts)
                .map(|(a, b)| {
                    if a == b {
                        a.to_string()
                    } else {
                        format!("{a}->{b}")
                    }
                })
                .collect();
            let nums: Vec<i32> = set.iter().copied().collect();
            for (name, solve) in SOLUTIONS {
                assert_eq!(solve(nums.clone()), expected, "{name}: {nums:?}");
            }
        }
    }
}
