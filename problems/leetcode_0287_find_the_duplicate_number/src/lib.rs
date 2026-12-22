//! LeetCode 287: Find the Duplicate Number.
//! https://leetcode.com/problems/find-the-duplicate-number/
//!
//! Niz ima n + 1 brojeva od 1 do n. Tačno jedan broj se ponavlja, dvaput
//! ili više puta; vrati ga. Niz ne sme da se menja, a dodatna memorija mora
//! da bude stalna. n je od 1 do 10^5.

pub mod bit_count;
pub mod brute_force;
pub mod count_half;
pub mod floyd;
pub mod seen_table;

pub type Solver = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 5] = [
    ("brute_force", brute_force::find_duplicate),
    ("seen_table", seen_table::find_duplicate),
    ("count_half", count_half::find_duplicate),
    ("bit_count", bit_count::find_duplicate),
    ("floyd", floyd::find_duplicate),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec()), expected, "{name}: {nums:?}");
        }
    }

    /// Ponovljen broj ako je ulaz ispravan, a inače `None`.
    fn only_duplicate(nums: &[i32]) -> Option<i32> {
        let count = |v: i32| nums.iter().filter(|&&x| x == v).count();
        let mut twice = (1..nums.len() as i32).filter(|&v| count(v) > 1);
        let first = twice.next();
        if twice.next().is_some() { None } else { first }
    }

    fn below(state: &mut u64, limit: usize) -> usize {
        *state ^= *state << 13;
        *state ^= *state >> 7;
        *state ^= *state << 17;
        ((*state >> 20) % limit as u64) as usize
    }

    /// Ponovljen broj na `copies` mesta, a ostali su različiti.
    fn build(n: usize, copies: usize, state: &mut u64) -> (Vec<i32>, i32) {
        let mut values: Vec<i32> = (1..=n as i32).collect();
        for i in (1..n).rev() {
            values.swap(i, below(state, i + 1));
        }
        let duplicate = values[0];
        values.truncate(n + 2 - copies);
        values.resize(n + 1, duplicate);
        for i in (1..=n).rev() {
            values.swap(i, below(state, i + 1));
        }
        (values, duplicate)
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 3, 4, 2, 2], 2);
        check(&[3, 1, 3, 4, 2], 3);
        check(&[3, 3, 3, 3, 3], 3);
    }

    #[test]
    fn borders() {
        check(&[1, 1], 1);
        check(&[1, 1, 2], 1);
        check(&[2, 2, 2], 2);
        check(&[1, 2, 3, 4, 4], 4);
        check(&[4, 3, 2, 1, 1], 1);
        // broj na svom mestu je krug od jednog čvora, i ne smeta
        check(&[2, 1, 2, 3], 2);
    }

    /// Svaki ispravan niz do n = 6.
    #[test]
    fn every_input() {
        for n in 1..=6_usize {
            let mut tried = 0;
            for code in 0..n.pow(n as u32 + 1) {
                let digit = |i: u32| (code / n.pow(i) % n) as i32 + 1;
                let nums: Vec<i32> = (0..=n as u32).map(digit).collect();
                if let Some(answer) = only_duplicate(&nums) {
                    check(&nums, answer);
                    tried += 1;
                }
            }
            assert!(tried > 0);
        }
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for round in 0..5_000 {
            let n = 1 + round % 80;
            let copies = 2 + below(&mut state, n);
            let (nums, answer) = build(n, copies, &mut state);
            assert_eq!(only_duplicate(&nums), Some(answer));
            check(&nums, answer);
        }
    }

    /// Najveće n: slučajno, uređeno, i lanac koji prođe kroz sva mesta.
    #[test]
    fn longest() {
        let n = 100_000;
        let mut state = 7;
        for copies in [2, 3, 50_000, 100_001] {
            let (nums, answer) = build(n, copies, &mut state);
            for (name, solve) in SOLUTIONS {
                if name != "brute_force" {
                    assert_eq!(solve(nums.clone()), answer, "{name}: {copies}");
                }
            }
        }
        let last = n as i32;
        for answer in [1, 50_000, last] {
            // 0 → 1 → 2 → ... → n → answer
            let mut chain: Vec<i32> = (1..=last).collect();
            chain.push(answer);
            for (name, solve) in SOLUTIONS {
                if name != "brute_force" {
                    assert_eq!(solve(chain.clone()), answer, "{name}: lanac");
                }
            }
        }
    }
}
