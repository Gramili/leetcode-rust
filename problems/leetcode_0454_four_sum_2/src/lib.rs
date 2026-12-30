//! LeetCode 454: 4Sum II.
//! https://leetcode.com/problems/4sum-ii/
//!
//! Četiri niza iste dužine n, od 1 do 200. Koliko ima četvorki mesta, po
//! jedno iz svakog niza, čiji je zbir brojeva nula? Brojevi su od -2^28 do
//! 2^28.

pub mod brute_force;
pub mod pair_sums;
pub mod sorted_sums;
pub mod three_loops;

pub type Solution = fn(Vec<i32>, Vec<i32>, Vec<i32>, Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("brute_force", brute_force::four_sum_count),
    ("three_loops", three_loops::four_sum_count),
    ("sorted_sums", sorted_sums::four_sum_count),
    ("pair_sums", pair_sums::four_sum_count),
];

#[cfg(test)]
mod tests {
    use super::*;

    const TOP: i32 = 1 << 28;

    fn run(solve: Solution, [a, b, c, d]: &[Vec<i32>; 4]) -> i32 {
        solve(a.clone(), b.clone(), c.clone(), d.clone())
    }

    fn check(input: [&[i32]; 4], expected: i32) {
        let input = input.map(<[i32]>::to_vec);
        for (name, solve) in SOLUTIONS {
            assert_eq!(run(solve, &input), expected, "{name}: {input:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check([&[1, 2], &[-2, -1], &[-1, 2], &[0, 2]], 2);
        check([&[0], &[0], &[0], &[0]], 1);
    }

    #[test]
    fn repeated_numbers_count_every_time() {
        check([&[0, 0], &[0, 0], &[0, 0], &[0, 0]], 16);
        check([&[1, 1], &[2, 2], &[-3, 0], &[0, 5]], 4);
        check([&[1], &[1], &[1], &[1]], 0);
    }

    /// Zbir četiri najveća broja je 2^30, pa i32 ne može da se prelije.
    #[test]
    fn largest_numbers() {
        check([&[TOP; 3], &[TOP; 3], &[-TOP; 3], &[-TOP; 3]], 81);
        check([&[TOP; 3], &[TOP; 3], &[TOP; 3], &[TOP; 3]], 0);
        check([&[-TOP; 3], &[-TOP; 3], &[-TOP; 3], &[-TOP; 3]], 0);
        check([&[TOP, -TOP], &[TOP, 0], &[-TOP, 0], &[-TOP, TOP]], 4);
    }

    /// Najveći mogući odgovor, 200^4 = 1,6 milijardi, još staje u i32.
    #[test]
    fn largest_answer() {
        let input = [(); 4].map(|()| vec![0; 200]);
        for (name, solve) in &SOLUTIONS[1..] {
            assert_eq!(run(*solve, &input), 1_600_000_000, "{name}");
        }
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
        for round in 0..3_000 {
            let n = 1 + below(7) as usize;
            // Mali rasponi daju mnogo pogodaka, a svaki peti krug je pun.
            let top = if round % 5 == 0 {
                TOP as u64
            } else {
                1 + below(12)
            };
            let input = [(); 4].map(|()| -> Vec<i32> {
                (0..n)
                    .map(|_| below(2 * top + 1) as i32 - top as i32)
                    .collect()
            });
            let [a, b, c, d] = &input;
            let mut expected = 0;
            for i in 0..n.pow(4) {
                let sum = i64::from(a[i % n])
                    + i64::from(b[i / n % n])
                    + i64::from(c[i / n / n % n])
                    + i64::from(d[i / n / n / n]);
                expected += i32::from(sum == 0);
            }
            for (name, solve) in SOLUTIONS {
                assert_eq!(run(solve, &input), expected, "{name}: {input:?}");
            }
        }
    }

    /// Najduži nizovi: dva oblika istog računa moraju da se slože.
    #[test]
    fn longest() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        for top in [50_i64, i64::from(TOP)] {
            let input = [(); 4].map(|()| -> Vec<i32> {
                (0..200)
                    .map(|_| {
                        state ^= state << 13;
                        state ^= state >> 7;
                        state ^= state << 17;
                        ((state >> 20) as i64 % (2 * top + 1) - top) as i32
                    })
                    .collect()
            });
            assert_eq!(
                run(pair_sums::four_sum_count, &input),
                run(sorted_sums::four_sum_count, &input)
            );
        }
    }
}
