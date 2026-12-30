//! LeetCode 396: Rotate Function.
//! https://leetcode.com/problems/rotate-function/
//!
//! F(k) je zbir mesto * broj, kad se niz okrene za k mesta udesno. Traži se
//! najveći F(k). Niz ima od 1 do 10^5 brojeva, svaki od -100 do 100, a
//! odgovor staje u 32 bita. Za ostale F(k) to nije obećano.

pub mod brute_force;
pub mod difference;

pub type Solution = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 2] = [
    ("brute_force", brute_force::max_rotate_function),
    ("difference", difference::max_rotate_function),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec()), expected, "{name}: {nums:?}");
        }
    }

    /// Uzor koji niz stvarno okreće, pa sabira po definiciji.
    fn values(nums: &[i32]) -> Vec<i64> {
        let mut now = nums.to_vec();
        (0..nums.len())
            .map(|_| {
                let value = (0_i64..).zip(&now).map(|(i, &x)| i * i64::from(x)).sum();
                now.rotate_right(1);
                value
            })
            .collect()
    }

    /// F(k) bez hodanja kroz rotacije: početni zbir i zbir prvih `cut`.
    fn closed_form(nums: &[i32]) -> i64 {
        let n = nums.len() as i64;
        let first: i64 = (0_i64..).zip(nums).map(|(i, &x)| i * i64::from(x)).sum();
        let sum: i64 = nums.iter().map(|&x| i64::from(x)).sum();
        let (mut prefix, mut best) = (0, first);
        for (cut, &x) in (1_i64..).zip(nums) {
            prefix += i64::from(x);
            best = best.max(first + n * prefix - cut * sum);
        }
        best
    }

    #[test]
    fn leetcode_examples() {
        check(&[4, 3, 2, 6], 26);
        check(&[100], 0);
    }

    #[test]
    fn small_and_negative() {
        check(&[-100], 0);
        check(&[0], 0);
        check(&[1, 2], 2);
        check(&[2, 1], 2);
        check(&[-1, -2], -1);
        // svi zbirovi su negativni, pa odgovor nije 0
        check(&[-3, -5, -4], -10);
        check(&[-7; 5], -70);
        check(&[5; 4], 30);
        // najbolja je poslednja rotacija
        check(&[9, 1, 1], 19);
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
            let n = 1 + below(12);
            let top = 1 + below(100) as i32;
            let shift = below(3) as i32 - 1;
            let nums: Vec<i32> = (0..n)
                .map(|_| (below(2 * top as u64 + 1) as i32 - top + shift * top).clamp(-100, 100))
                .collect();
            let expected = *values(&nums).iter().max().unwrap();
            assert_eq!(closed_form(&nums), expected);
            check(&nums, expected as i32);
        }
    }

    /// Odgovor staje u i32, a F(0) ne staje: u i32 bi se prelio u pozitivan.
    #[test]
    fn value_outside_i32() {
        // prva polovina su nule, a druga je sva od -100
        let mut nums = vec![0; 10_000];
        nums[5_000..].fill(-100);
        let first: i64 = (0_i64..).zip(&nums).map(|(i, &x)| i * i64::from(x)).sum();
        assert_eq!(first, -3_749_750_000);
        assert!(first < i64::from(i32::MIN) && first as i32 > 0);
        // najbolje je kad negativni dođu na mesta od 0 do 4999
        check(&nums, -1_249_750_000);
    }

    /// Najduži niz: poredi se sa zatvorenim oblikom, a gruba sila je
    /// proverena na istom rasporedu od 2.000 brojeva.
    #[test]
    fn longest() {
        let make = |n: usize| -> Vec<i32> {
            (0..n)
                .map(|i| match i % 7 {
                    0..3 => 3,
                    3..6 => -3,
                    _ => i32::from(i % 70 == 6) - i32::from(i % 70 == 13),
                })
                .collect()
        };
        let short = make(2_000);
        check(&short, *values(&short).iter().max().unwrap() as i32);
        let long = make(100_000);
        let expected = i32::try_from(closed_form(&long)).unwrap();
        assert_eq!(difference::max_rotate_function(long), expected);
    }
}
