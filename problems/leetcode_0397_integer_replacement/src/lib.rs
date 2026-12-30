//! LeetCode 397: Integer Replacement.
//! https://leetcode.com/problems/integer-replacement/
//!
//! Paran broj se polovi, a neparan se menja u n + 1 ili n - 1. Vrati
//! najmanji broj koraka do 1. n je od 1 do 2^31 - 1.

pub mod greedy;
pub mod memoized;
pub mod signed_digits;
pub mod try_both;

pub type Solution = fn(i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("try_both", try_both::integer_replacement),
    ("memoized", memoized::integer_replacement),
    ("greedy", greedy::integer_replacement),
    ("signed_digits", signed_digits::integer_replacement),
];

/// Bez ijednog izbora: za svaki prefiks zapisa pamti cenu za njega i za
/// broj posle njega. Koriste ga testovi i merenje.
pub fn two_values(n: i32) -> i32 {
    // Cena za 1 i cena za 2.
    let (mut low, mut high) = (0, 1);
    for bit in (0..n.ilog2()).rev() {
        (low, high) = if n >> bit & 1 == 0 {
            // v postaje 2v, a v + 1 postaje 2v + 1.
            (1 + low, 2 + low.min(high))
        } else {
            (2 + low.min(high), 1 + high)
        };
    }
    low
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::VecDeque;

    fn check(n: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(n), expected, "{name}: {n}");
        }
        assert_eq!(two_values(n), expected, "two_values: {n}");
    }

    /// Najkraći put unazad od 1, u širinu i bez ijedne pretpostavke o
    /// izboru; brojevi idu dvostruko dalje od granice.
    fn distances(limit: usize) -> Vec<i32> {
        let mut far = vec![-1; 2 * limit + 2];
        far[1] = 0;
        let mut queue = VecDeque::from([1_usize]);
        while let Some(x) = queue.pop_front() {
            let odd = [x - 1, x + 1].map(|y| if y % 2 == 1 { y } else { 0 });
            for y in [2 * x, odd[0], odd[1]] {
                if y > 0 && y < far.len() && far[y] < 0 {
                    far[y] = far[x] + 1;
                    queue.push_back(y);
                }
            }
        }
        far.truncate(limit + 1);
        far
    }

    /// Koliko poziva napravi `try_both`: par za prefiks zapisa i za broj
    /// posle njega, isto kao u `two_values`.
    fn calls(n: i32) -> u64 {
        // Za 1 jedan poziv, za 2 dva.
        let (mut low, mut high) = (1, 2);
        for bit in (0..n.ilog2()).rev() {
            (low, high) = if n >> bit & 1 == 0 {
                (1 + low, 1 + low + high)
            } else {
                (1 + low + high, 1 + high)
            };
        }
        low
    }

    #[test]
    fn leetcode_examples() {
        check(8, 3);
        check(7, 4);
        check(4, 2);
    }

    #[test]
    fn smallest() {
        for (n, steps) in [(1, 0), (2, 1), (3, 2), (5, 3), (6, 3), (9, 4), (15, 5)] {
            check(n, steps);
        }
        check(45, 8);
        check(93, 9);
    }

    #[test]
    fn largest() {
        // Jedan korak do 2^31, pa 31 polovljenje.
        check(i32::MAX, 32);
        check(i32::MAX - 1, 32);
        check(i32::MAX - 2, 33);
        check(1 << 30, 30);
        check((1 << 30) + 1, 31);
        check((1 << 30) - 1, 31);
    }

    #[test]
    fn shortest_paths_agree() {
        let far = distances(100_000);
        for (n, &steps) in far.iter().enumerate().skip(1) {
            check(n as i32, steps);
        }
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for _ in 0..300 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            let n = ((state >> 20) as i32 & i32::MAX).max(1);
            check(n, two_values(n));
        }
        // Bez spore rekurzije može i mnogo više.
        for _ in 0..1_000_000 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            let n = ((state >> 20) as i32 & i32::MAX).max(1);
            assert_eq!(greedy::integer_replacement(n), two_values(n), "{n}");
            assert_eq!(signed_digits::integer_replacement(n), two_values(n), "{n}");
        }
    }

    /// Tvrdnje iz dokaza: susedi se razlikuju najviše za jedan, a paran
    /// sused nikad nije skuplji od neparnog.
    #[test]
    fn neighbours() {
        let far = distances(100_001);
        for n in 1..=100_000 {
            assert!((far[n] - far[n + 1]).abs() <= 1, "{n}");
            if n % 2 == 1 && n > 1 {
                assert!(far[n - 1] <= far[n] && far[n + 1] <= far[n], "{n}");
            }
        }
    }

    /// Samo kod 3 je pravilo „11 ide naviše“ pogrešno.
    #[test]
    fn three_is_the_only_exception() {
        let far = distances(100_001);
        let wrong: Vec<usize> = (3..=100_000)
            .step_by(4)
            .filter(|&n| far[n + 1] > far[n - 1])
            .collect();
        assert_eq!(wrong, [3]);
    }

    /// Brojevi poziva sa stranice.
    #[test]
    fn number_of_calls() {
        assert_eq!(calls(45), 35);
        assert_eq!(calls(i32::MAX), 526);
        // Naizmenične nule i jedinice: Fibonačijev rast.
        assert_eq!(calls(0x5555_5555), 6_534_925);
        let most = (1..1 << 20).max_by_key(|&n| (calls(n), -n)).unwrap();
        assert_eq!((most, calls(most)), (873_813, 35_420));
    }

    /// Za svako n: cifre 1, 0, -1 iz n i 3n daju n, a susedne nisu obe
    /// različite od nule. Tako piše i dokaz na stranici.
    #[test]
    fn digits_are_spread_out() {
        for n in 1..=100_000_i64 {
            let changes = (n ^ (3 * n)) >> 1;
            assert_eq!(changes & (changes >> 1), 0, "{n}");
            let value: i64 = (0..20)
                .map(|i| ((((3 * n) >> (i + 1)) & 1) - ((n >> (i + 1)) & 1)) << i)
                .sum();
            assert_eq!(value, n);
        }
    }
}
