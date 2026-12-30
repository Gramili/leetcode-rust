//! LeetCode 390: Elimination Game.
//! https://leetcode.com/problems/elimination-game/
//!
//! Iz spiska 1, 2, ..., n se briše svaki drugi broj, naizmenično sleva i
//! zdesna, dok ne ostane jedan. Vrati ga. n je od 1 do 10^9.

pub mod bits;
pub mod mirror;
pub mod remove_from_list;
pub mod track_head;

pub type Solution = fn(i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("remove_from_list", remove_from_list::last_remaining),
    ("track_head", track_head::last_remaining),
    ("mirror", mirror::last_remaining),
    ("bits", bits::last_remaining),
];

#[cfg(test)]
mod tests {
    use super::*;

    const TOP: i32 = 1_000_000_000;

    /// Uzor po tekstu zadatka: spisak se ne okreće, nego se zdesna ide od
    /// kraja i briše jedan po jedan.
    fn expected(n: i32) -> i32 {
        let mut list: Vec<i32> = (1..=n).collect();
        let mut from_left = true;
        while list.len() > 1 {
            let last = list.len() - 1;
            let mut place = 0;
            list.retain(|_| {
                let from_start = if from_left { place } else { last - place };
                place += 1;
                from_start % 2 == 1
            });
            from_left = !from_left;
        }
        list[0]
    }

    /// Tri rešenja bez spiska, za n koje spisak ne bi podneo.
    fn agree(n: i32) {
        let answer = track_head::last_remaining(n);
        assert_eq!(mirror::last_remaining(n), answer, "mirror: {n}");
        assert_eq!(bits::last_remaining(n), answer, "bits: {n}");
        assert!((1..=n).contains(&answer), "{n}");
    }

    #[test]
    fn leetcode_examples() {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(9), 6, "{name}");
            assert_eq!(solve(1), 1, "{name}");
        }
    }

    #[test]
    fn every_small_n() {
        for n in 1..=3_000 {
            for (name, solve) in SOLUTIONS {
                assert_eq!(solve(n), expected(n), "{name}: {n}");
            }
        }
    }

    /// Spisak od milion brojeva, i susedi stepena dvojke.
    #[test]
    fn long_lists() {
        for n in [65_535, 65_536, 65_537, 999_999, 1_000_000] {
            for (name, solve) in SOLUTIONS {
                assert_eq!(solve(n), expected(n), "{name}: {n}");
            }
        }
    }

    #[test]
    fn around_powers_of_two() {
        for power in 1..30 {
            for n in (1 << power) - 1..=(1 << power) + 1 {
                agree(n);
            }
        }
    }

    /// Najveće n iz zadatka, i najveće koje staje u i32.
    #[test]
    fn largest() {
        for n in [TOP - 1, TOP, i32::MAX - 1, i32::MAX] {
            agree(n);
        }
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for _ in 0..1_000_000 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            agree(1 + ((state >> 20) % TOP as u64) as i32);
        }
    }

    /// Tvrdnja sa stranice: prvi se pomera zdesna samo kad je neparno.
    #[test]
    fn head_moves_from_right_only_when_odd() {
        for left in 2..200 {
            let last = left - 1;
            // zdesna otpadaju mesta last, last - 2, ...
            let removed: Vec<i32> = (0..left).filter(|i| (last - i) % 2 == 0).collect();
            assert_eq!(removed.contains(&0), left % 2 == 1, "{left}");
        }
    }
}
