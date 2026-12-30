//! LeetCode 386: Lexicographical Numbers.
//! https://leetcode.com/problems/lexicographical-numbers/
//!
//! Vrati brojeve od 1 do n poređane kao reči u rečniku, u O(n) vremena i sa
//! O(1) dodatne memorije. n je od 1 do 50.000.

pub mod digit_tree;
pub mod next_number;
pub mod sort_texts;

pub type Solution = fn(i32) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("sort_texts", sort_texts::lexical_order),
    ("digit_tree", digit_tree::lexical_order),
    ("next_number", next_number::lexical_order),
];

#[cfg(test)]
mod tests {
    use super::*;

    const TOP: i32 = 50_000;

    fn check(n: i32, expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(n), expected, "{name}: {n}");
        }
    }

    /// Uzor bez teksta i bez stabla: cifre dopunjene nulama do pet mesta,
    /// a kod istih dopuna prvo kraći broj.
    fn expected(n: i32) -> Vec<i32> {
        let mut all: Vec<i32> = (1..=n).collect();
        all.sort_by_key(|&x| {
            let digits = x.ilog10();
            (i64::from(x) * 10_i64.pow(9 - digits), digits)
        });
        all
    }

    #[test]
    fn leetcode_examples() {
        check(13, &[1, 10, 11, 12, 13, 2, 3, 4, 5, 6, 7, 8, 9]);
        check(2, &[1, 2]);
    }

    /// Ispod deset nema nastavaka, pa je redosled običan.
    #[test]
    fn one_digit() {
        for n in 1..10 {
            check(n, &(1..=n).collect::<Vec<_>>());
        }
    }

    #[test]
    fn ends_with_zero() {
        check(10, &[1, 10, 2, 3, 4, 5, 6, 7, 8, 9]);
        check(
            20,
            &[
                1, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 2, 20, 3, 4, 5, 6, 7, 8, 9,
            ],
        );
        for (_, solve) in SOLUTIONS {
            assert_eq!(solve(100)[..5], [1, 10, 100, 11, 12]);
        }
    }

    /// Posle 199 se vraćaju dve cifre, a posle 1999 tri.
    #[test]
    fn long_way_up() {
        for (name, solve) in SOLUTIONS {
            for (n, last) in [(19, 19), (250, 199), (1_999, 1_999), (20_000, 19_999)] {
                let order = solve(n);
                let at = order.iter().position(|&x| x == last).unwrap();
                assert_eq!(order[at + 1], 2, "{name}: {n}");
            }
        }
    }

    #[test]
    fn every_small_n() {
        for n in 1..=1_200 {
            check(n, &expected(n));
        }
    }

    #[test]
    fn around_powers_of_ten() {
        for power in [1_000, 10_000] {
            for n in power - 2..=power + 2 {
                check(n, &expected(n));
            }
        }
        check(TOP - 1, &expected(TOP - 1));
        check(TOP, &expected(TOP));
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for _ in 0..60 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            let n = 1 + ((state >> 20) % TOP as u64) as i32;
            check(n, &expected(n));
        }
    }

    /// Tvrdnja sa stranice: spuštanja ima n / 10, a skinutih cifara za
    /// jednu više. Brojač ide istim koracima kao `next_number`.
    #[test]
    fn steps_are_linear() {
        for n in 1..=3_000 {
            let (mut x, mut written, mut down, mut up) = (1, 0, 0, 0);
            while written < n {
                if x <= n / 10 {
                    written += 1;
                    x *= 10;
                    down += 1;
                } else {
                    let last = (x / 10 * 10 + 9).min(n);
                    written += last - x + 1;
                    x = last;
                    while x % 10 == 9 || x == n {
                        x /= 10;
                        up += 1;
                    }
                    x += 1;
                }
            }
            assert_eq!((written, down, up), (n, n / 10, n / 10 + 1), "{n}");
        }
    }
}
