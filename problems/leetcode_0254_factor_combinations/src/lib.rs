//! LeetCode 254: Factor Combinations.
//! https://leetcode.com/problems/factor-combinations/
//!
//! Broj n se piše kao proizvod činilaca većih od 1 i manjih od n. Vrati sva
//! takva rastavljanja, svako jednom, bilo kojim redom; n je od 1 do 10^7.

pub mod all_factors;
pub mod divisors_only;
pub mod up_to_root;

pub type Solution = fn(i32) -> Vec<Vec<i32>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("all_factors", all_factors::get_factors),
    ("up_to_root", up_to_root::get_factors),
    ("divisors_only", divisors_only::get_factors),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn sorted(mut found: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
        found.sort_unstable();
        found
    }

    fn check(n: i32, expected: &[&[i32]]) {
        let expected = sorted(expected.iter().map(|f| f.to_vec()).collect());
        for (name, solve) in SOLUTIONS {
            assert_eq!(sorted(solve(n)), expected, "{name}: {n}");
        }
    }

    /// Nezavisan broj rastavljanja za svaki n do granice: činioci se nude
    /// jedan po jedan, kao stvari u rancu, samo što se množe.
    fn counts(limit: usize) -> Vec<usize> {
        let mut ways = vec![0_usize; limit + 1];
        ways[1] = 1;
        for d in 2..=limit {
            for product in (d..=limit).step_by(d) {
                ways[product] += ways[product / d];
            }
        }
        // sam broj n se ne računa, a jedinica se ne rastavlja
        ways.iter().map(|w| w.saturating_sub(1)).collect()
    }

    /// Svako rastavljanje je ispravno, uređeno i samo jednom u spisku.
    fn assert_valid(n: i32, found: Vec<Vec<i32>>, name: &str) {
        for factors in &found {
            assert!(factors.len() > 1, "{name}: {n}");
            assert!(factors[0] > 1, "{name}: {n}");
            assert!(factors.is_sorted(), "{name}: {n} {factors:?}");
            assert_eq!(factors.iter().product::<i32>(), n, "{name}");
        }
        let all = found.len();
        let mut found = sorted(found);
        found.dedup();
        assert_eq!(found.len(), all, "{name}: {n} ima ponovljeno");
    }

    #[test]
    fn leetcode_examples() {
        check(1, &[]);
        check(12, &[&[2, 6], &[3, 4], &[2, 2, 3]]);
        check(37, &[]);
        check(
            32,
            &[
                &[2, 16],
                &[2, 2, 8],
                &[2, 2, 2, 4],
                &[2, 2, 2, 2, 2],
                &[2, 4, 4],
                &[4, 8],
            ],
        );
    }

    #[test]
    fn primes_squares_and_borders() {
        check(2, &[]);
        check(3, &[]);
        check(4, &[&[2, 2]]);
        check(6, &[&[2, 3]]);
        check(49, &[&[7, 7]]);
        check(27, &[&[3, 9], &[3, 3, 3]]);
        // najveći prost do granice, i kvadrat najvećeg prostog do korena
        check(9_999_991, &[]);
        check(3_137 * 3_137, &[&[3_137, 3_137]]);
        check(2 * 4_999_999, &[&[2, 4_999_999]]);
    }

    #[test]
    fn every_number_up_to_3000() {
        let expected = counts(3_000);
        for n in 1..=3_000 {
            for (name, solve) in SOLUTIONS {
                let found = solve(n);
                assert_eq!(found.len(), expected[n as usize], "{name}: {n}");
                assert_valid(n, found, name);
            }
        }
    }

    #[test]
    fn random_up_to_limit() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for round in 0..3_000 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            let n = 1 + (state % 10_000_000) as i32;
            let found = divisors_only::get_factors(n);
            let other = up_to_root::get_factors(n);
            assert_eq!(found, other, "{n}");
            if round < 10 {
                assert_eq!(sorted(all_factors::get_factors(n)), sorted(other), "{n}");
            }
            assert_valid(n, found, "divisors_only");
        }
    }

    /// Najviše rastavljanja od svih dozvoljenih brojeva.
    #[test]
    fn richest_numbers() {
        let expected = counts(10_000_000);
        let (most, n) = (1..expected.len()).map(|n| (expected[n], n)).max().unwrap();
        println!("najviše: {n} ima {most}");
        for n in [n, 8_388_608, 8_648_640, 9_999_360, 10_000_000] {
            for (name, solve) in SOLUTIONS {
                let found = solve(n as i32);
                assert_eq!(found.len(), expected[n], "{name}: {n}");
                assert_valid(n as i32, found, name);
            }
        }
    }
}
