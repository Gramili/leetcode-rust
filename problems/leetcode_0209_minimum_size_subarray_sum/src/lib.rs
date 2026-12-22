//! LeetCode 209: Minimum Size Subarray Sum.
//! https://leetcode.com/problems/minimum-size-subarray-sum/
//!
//! Niz pozitivnih brojeva i pozitivan cilj. Vrati dužinu najkraćeg
//! neprekidnog dela čiji je zbir najmanje `target`, ili 0 ako ga nema.
//! Dužina je od 1 do 10⁵, brojevi od 1 do 10⁴, cilj od 1 do 10⁹.
//! Dodatno se traži i rešenje u O(n log n).

pub mod brute_force;
pub mod by_length;
pub mod prefix_sums;
pub mod sliding_window;

pub type Solution = fn(i32, Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("brute_force", brute_force::min_sub_array_len),
    ("by_length", by_length::min_sub_array_len),
    ("prefix_sums", prefix_sums::min_sub_array_len),
    ("sliding_window", sliding_window::min_sub_array_len),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(target: i32, nums: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(
                solve(target, nums.to_vec()),
                expected,
                "{name}: {target} {nums:?}"
            );
        }
    }

    #[test]
    fn leetcode_examples() {
        check(7, &[2, 3, 1, 2, 4, 3], 2);
        check(4, &[1, 4, 4], 1);
        check(11, &[1; 8], 0);
    }

    #[test]
    fn edges() {
        check(1, &[1], 1);
        check(2, &[1], 0);
        // Tačno ceo niz, i za jedan previše.
        check(6, &[1, 2, 3], 3);
        check(7, &[1, 2, 3], 0);
        // Dovoljan je jedan broj, tek na kraju.
        check(9, &[1, 1, 1, 9], 1);
        // Odgovor je na samom početku.
        check(9, &[5, 4, 1, 1, 1, 1, 3], 2);
    }

    #[test]
    fn largest_sums() {
        // Zbir celog niza je tačno 10⁹, najveći dozvoljen cilj. Gruba sila
        // bi ovde imala oko 5 milijardi koraka, pa je izostavljena.
        for (name, solve) in SOLUTIONS {
            if name != "brute_force" {
                assert_eq!(
                    solve(1_000_000_000, vec![10_000; 100_000]),
                    100_000,
                    "{name}"
                );
                assert_eq!(solve(1_000_000_000, vec![9_999; 100_000]), 0, "{name}");
            }
        }
    }

    /// Kako radi prozor kad ima negativnih brojeva: pogrešno. Zadatak ih
    /// zato i ne dozvoljava, a stranica koristi baš ovaj primer.
    #[test]
    fn window_needs_positive_numbers() {
        assert_eq!(brute_force::min_sub_array_len(5, vec![3, -2, 5]), 1);
        assert_eq!(sliding_window::min_sub_array_len(5, vec![3, -2, 5]), 3);
    }

    #[test]
    fn random_against_definition() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for _ in 0..3_000 {
            let nums: Vec<i32> = (0..1 + next(12)).map(|_| 1 + next(9) as i32).collect();
            let target = 1 + next(60) as i32;
            // Svi delovi, redom po dužini.
            let expected = (1..=nums.len())
                .find(|&len| nums.windows(len).any(|w| w.iter().sum::<i32>() >= target))
                .unwrap_or(0);
            check(target, &nums, expected as i32);
        }
    }
}
