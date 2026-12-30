//! LeetCode 495: Teemo Attacking.
//! https://leetcode.com/problems/teemo-attacking/
//!
//! Napad u trenutku `t` truje od `t` do `t + duration - 1`, a nov napad
//! meri trajanje ispočetka. Vrati koliko je sekundi ukupno otrovano.
//! Napada ima od 1 do 10^4, uređeni su neopadajuće, a trenuci i trajanje
//! su od 0 do 10^7.

pub mod mark_seconds;
pub mod merge_ranges;
pub mod one_pass;

pub type Solution = fn(Vec<i32>, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("mark_seconds", mark_seconds::find_poisoned_duration),
    ("merge_ranges", merge_ranges::find_poisoned_duration),
    ("one_pass", one_pass::find_poisoned_duration),
];

#[cfg(test)]
mod tests {
    use super::*;

    const MAX: i32 = 10_000_000;

    fn check(times: &[i32], duration: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            // Sekundu po sekundu bi za velika trajanja išlo predugo.
            if name == "mark_seconds" && times.len() as i64 * i64::from(duration) > 200_000 {
                continue;
            }
            let start = &times[..times.len().min(30)];
            assert_eq!(
                solve(times.to_vec(), duration),
                expected,
                "{name}: {start:?}, {duration}"
            );
        }
    }

    /// Po definiciji: sekunda je otrovana ako je neki napad pokriva.
    fn expected(times: &[i32], duration: i32) -> i32 {
        let last = times.last().unwrap() + duration;
        (0..last)
            .filter(|s| times.iter().any(|t| (*t..t + duration).contains(s)))
            .count() as i32
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 4], 2, 4);
        check(&[1, 2], 2, 3);
    }

    #[test]
    fn borders() {
        check(&[0], 0, 0);
        check(&[0], 1, 1);
        check(&[5], 7, 7);
        // Trajanje nula ne truje nikad.
        check(&[1, 2, 5, 5, 9], 0, 0);
        // Isti trenutak se broji jednom.
        check(&[3, 3, 3], 4, 4);
        // Kraj i početak se dodiruju, pa se ništa ne gubi.
        check(&[1, 4, 7], 3, 9);
        // Razmak je za jedan manji, pa za jedan veći od trajanja.
        check(&[1, 3], 3, 5);
        check(&[1, 5], 3, 6);
        check(&[1, 2, 5, 5, 9], 3, 10);
    }

    #[test]
    fn largest_input() {
        check(&[MAX], MAX, MAX);
        check(&[0, MAX], MAX, 2 * MAX);
        check(&[MAX; 10_000], MAX, MAX);
        let every: Vec<i32> = (0..10_000).map(|i| i * 1_000).collect();
        check(&every, 1, 10_000);
        check(&every, 1_000, MAX);
        check(&every, MAX, 9_999_000 + MAX);
    }

    /// Bez računanja kraja nema ni prelivanja blizu granice tipa.
    #[test]
    fn one_pass_never_computes_the_end() {
        let near = vec![i32::MAX - 5, i32::MAX - 1];
        assert_eq!(one_pass::find_poisoned_duration(near, 100), 104);
    }

    #[test]
    fn random_attacks() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut below = move |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..3_000 {
            let (n, span) = (1 + below(20), 1 + below(80));
            let mut times: Vec<i32> = (0..n).map(|_| below(span) as i32).collect();
            times.sort_unstable();
            let duration = below(12) as i32;
            check(&times, duration, expected(&times, duration));
        }
    }
}
