//! LeetCode 313: Super Ugly Number.
//! https://leetcode.com/problems/super-ugly-number/
//!
//! Dat je uređen spisak različitih prostih brojeva. Vrati n-ti po veličini
//! pozitivan broj čiji su svi prosti činioci sa tog spiska; prvi je 1. n je
//! do 10^5, prostih ima od 1 do 100, svaki od 2 do 1000, a odgovor staje u
//! 32 bita.

pub mod check_each;
pub mod pointers;
pub mod winner_tree;

pub type Solution = fn(i32, Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("check_each", check_each::nth_super_ugly_number),
    ("pointers", pointers::nth_super_ugly_number),
    ("winner_tree", winner_tree::nth_super_ugly_number),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(n: i32, primes: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            // provera redom ide do samog odgovora, pa je za velike spora
            if name == "check_each" && expected > 200_000 {
                continue;
            }
            let got = solve(n, primes.to_vec());
            assert_eq!(got, expected, "{name}: {n} {primes:?}");
        }
    }

    fn primes_to(limit: i32) -> Vec<i32> {
        let prime = |x: &i32| (2..*x).take_while(|d| d * d <= *x).all(|d| x % d != 0);
        (2..=limit).filter(prime).collect()
    }

    /// Uzor: svi dozvoljeni brojevi do granice, uređeni. Svaki nastaje
    /// jednom, jer činioci idu od manjeg ka većem.
    fn all_to(limit: i64, primes: &[i32]) -> Vec<i32> {
        let mut found = vec![1_i64];
        for &p in primes {
            let mut i = 0;
            while i < found.len() {
                let x = found[i] * i64::from(p);
                if x <= limit {
                    found.push(x);
                }
                i += 1;
            }
        }
        found.sort_unstable();
        found.into_iter().map(|x| x as i32).collect()
    }

    #[test]
    fn leetcode_examples() {
        check(12, &[2, 7, 13, 19], 32);
        check(1, &[2, 3, 5], 1);
    }

    #[test]
    fn borders() {
        check(1, &[997], 1);
        check(2, &[997], 997);
        check(31, &[2], 1 << 30);
        // isto kao Ugly Number II
        check(10, &[2, 3, 5], 12);
        check(1_690, &[2, 3, 5], 2_123_366_400);
        // 30 nude tri činioca odjednom
        check(18, &[2, 3, 5], 30);
        check(19, &[2, 3, 5], 32);
    }

    /// Poslednji član koji staje, dok sledeći kandidati više ne staju.
    #[test]
    fn candidates_overflow() {
        let top = i64::from(i32::MAX);
        for primes in [&[2][..], &[997], &[2, 7, 13, 19], &[983, 991, 997]] {
            let all = all_to(top, primes);
            for n in 1..=all.len() {
                check(n as i32, primes, all[n - 1]);
            }
        }
        // 997^4 ne staje u i32, a kandidat je već kod četvrtog člana
        check(4, &[997], 997 * 997 * 997);
    }

    #[test]
    fn random() {
        let pool = primes_to(1_000);
        assert_eq!(pool.len(), 168);
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        };
        for round in 0..400 {
            let most = [3, 10, 100][round % 3];
            let from = [6, 30, 168][round % 3];
            let mut primes: Vec<i32> = (0..1 + below(most)).map(|_| pool[below(from)]).collect();
            primes.sort_unstable();
            primes.dedup();
            let all = all_to(20_000, &primes);
            for _ in 0..5 {
                let n = 1 + below(all.len());
                check(n as i32, &primes, all[n - 1]);
            }
        }
    }

    /// Najveće n i najviše činilaca; granica je dovoljno velika za oba.
    #[test]
    fn largest() {
        let pool = primes_to(1_000);
        let (first, last) = (&pool[..100], &pool[68..]);
        for (primes, limit) in [(first, 10_000_000), (last, 1_000_000_000)] {
            let all = all_to(limit, primes);
            assert!(all.len() >= 100_000, "{}", all.len());
            check(100_000, primes, all[99_999]);
        }
    }

    /// Brojka sa stranice: najviše devet različitih činilaca deli jedan i32.
    #[test]
    fn at_most_nine_factors() {
        let nine: i64 = [2, 3, 5, 7, 11, 13, 17, 19, 23].iter().product();
        assert_eq!(nine, 223_092_870);
        assert!(nine * 29 > i64::from(i32::MAX));
    }
}
