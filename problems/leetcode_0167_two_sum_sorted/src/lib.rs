//! LeetCode 167: Two Sum II - Input Array Is Sorted.
//! https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/
//!
//! Niz `numbers` je uređen neopadajuće. Vrati indekse (od 1) dva različita
//! elementa čiji je zbir `target`. Rešenje postoji i jedinstveno je, a
//! dozvoljena je samo O(1) dodatna memorija.

pub mod binary_search;
pub mod brute_force;
pub mod hash_map;
pub mod two_pointers;

pub type Solver = fn(Vec<i32>, i32) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::two_sum),
    ("binary_search", binary_search::two_sum),
    ("hash_map", hash_map::two_sum),
    ("two_pointers", two_pointers::two_sum),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(numbers: &[i32], target: i32, expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            let got = solve(numbers.to_vec(), target);
            assert_eq!(got, expected, "{name}: {numbers:?} target={target}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[2, 7, 11, 15], 9, &[1, 2]);
        check(&[2, 3, 4], 6, &[1, 3]);
        check(&[-1, 0], -1, &[1, 2]);
    }

    /// Isti broj dvaput: dva različita mesta sa istom vrednošću.
    #[test]
    fn equal_values() {
        check(&[1, 3, 3, 8], 6, &[2, 3]);
        check(&[0, 0, 3, 4], 0, &[1, 2]);
        check(&[5, 5], 10, &[1, 2]);
    }

    /// Polovina targeta postoji samo jednom: ne sme da se upari sa sobom.
    #[test]
    fn half_target_once() {
        check(&[1, 3, 4, 5, 9], 8, &[2, 4]);
        check(&[-3, 2, 4, 6], 8, &[2, 4]);
    }

    #[test]
    fn negative_and_limits() {
        check(&[-1000, -999, 0, 1000], -1999, &[1, 2]);
        check(&[-1000, -1, 999, 1000], 1999, &[3, 4]);
        check(&[-1000, 1000], 0, &[1, 2]);
    }

    /// Za ulaze gde par nije jedinstven: odgovor mora da bude ispravan par.
    fn check_valid(numbers: &[i32], target: i32) {
        for (name, solve) in SOLUTIONS {
            let got = solve(numbers.to_vec(), target);
            let ok = matches!(got[..], [a, b] if 1 <= a && a < b
                && b as usize <= numbers.len()
                && numbers[a as usize - 1] + numbers[b as usize - 1] == target);
            assert!(ok, "{name}: {numbers:?} target={target} -> {got:?}");
        }
    }

    fn random(seed: u64, n: usize, spread: u64) -> (Vec<i32>, i32) {
        let mut s = seed;
        let mut next = move |k: u64| {
            s ^= s << 13;
            s ^= s >> 7;
            s ^= s << 17;
            s % k
        };
        let mut numbers: Vec<i32> = (0..n)
            .map(|_| next(spread) as i32 - (spread / 2) as i32)
            .collect();
        numbers.sort_unstable();
        let i = next(n as u64) as usize;
        let j = (i + 1 + next(n as u64 - 1) as usize) % n;
        let target = numbers[i] + numbers[j];
        (numbers, target)
    }

    #[test]
    fn random_small() {
        for seed in 1..2_000u64 {
            let n = 2 + seed as usize % 30;
            let spread = [3, 10, 100, 2001][seed as usize % 4];
            let (numbers, target) = random(seed * 7919, n, spread);
            check_valid(&numbers, target);
        }
    }

    /// Najveće ograničenje: 3 · 10⁴ brojeva iz celog opsega.
    #[test]
    fn largest_inputs() {
        // Gruba sila je ovde spora, pa samo dva slučaja.
        for seed in 1..3u64 {
            let (numbers, target) = random(seed, 30_000, 2001);
            check_valid(&numbers, target);
        }
        // Jedinstven par na samim krajevima: svi ostali su parni
        // i između, pa nijedan drugi zbir nije neparan.
        let n = 30_000;
        let mut numbers: Vec<i32> = (0..n).map(|i| -998 + 2 * (i as i32 % 999)).collect();
        numbers.sort_unstable();
        numbers[0] = -1000;
        numbers[n - 1] = 999;
        check(&numbers, -1, &[1, n as i32]);
    }
}
