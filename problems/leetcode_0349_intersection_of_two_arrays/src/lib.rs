//! LeetCode 349: Intersection of Two Arrays.
//! https://leetcode.com/problems/intersection-of-two-arrays/
//!
//! Vrati brojeve koji postoje u oba niza, svaki samo jednom, bilo kojim
//! redom. Dužine su od 1 do 1000, vrednosti od 0 do 1000.

pub mod bitset;
pub mod brute_force;
pub mod hash_set;
pub mod marks;
pub mod two_pointers;

pub type Solution = fn(Vec<i32>, Vec<i32>) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 5] = [
    ("brute_force", brute_force::intersection),
    ("two_pointers", two_pointers::intersection),
    ("hash_set", hash_set::intersection),
    ("bitset", bitset::intersection),
    ("marks", marks::intersection),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::BTreeSet;

    /// Red u odgovoru nije važan, pa se poredi uređen. Ponavljanje se vidi,
    /// jer se poredi niz, a ne skup.
    fn check(a: &[i32], b: &[i32], expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            for (x, y) in [(a, b), (b, a)] {
                let mut got = solve(x.to_vec(), y.to_vec());
                got.sort_unstable();
                assert_eq!(got, expected, "{name}: {x:?} {y:?}");
            }
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 2, 1], &[2, 2], &[2]);
        check(&[4, 9, 5], &[9, 4, 9, 8, 4], &[4, 9]);
    }

    #[test]
    fn edges() {
        check(&[7], &[7], &[7]);
        check(&[7], &[8], &[]);
        check(&[3; 20], &[3; 5], &[3]);
        check(&[1, 3, 5], &[2, 4, 6], &[]);
        // krajevi opsega i granice između reči od 64 bita
        let border = [0, 63, 64, 127, 128, 959, 960, 999, 1000];
        check(&border, &border, &border);
        check(&[0, 64, 1000], &[63, 65, 999], &[]);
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
        for _ in 0..5_000 {
            let spread = [5, 40, 1_001][below(3) as usize];
            let mut nums = || {
                let n = 1 + below(40);
                (0..n).map(|_| below(spread) as i32).collect::<Vec<i32>>()
            };
            let (a, b) = (nums(), nums());
            let other: BTreeSet<i32> = b.iter().copied().collect();
            let both: BTreeSet<i32> = a.iter().copied().filter(|x| other.contains(x)).collect();
            check(&a, &b, &both.into_iter().collect::<Vec<_>>());
        }
    }

    /// Najduži nizovi: isti skup, bez preseka, i jedan broj zajednički.
    #[test]
    fn longest() {
        let all: Vec<i32> = (1..=1_000).collect();
        let mut back = all.clone();
        back.reverse();
        check(&all, &back, &all);
        let even: Vec<i32> = (0..1_000).map(|i| i % 501 * 2).collect();
        let odd: Vec<i32> = (0..1_000).map(|i| i % 500 * 2 + 1).collect();
        check(&even, &odd, &[]);
        let mut one = odd.clone();
        one[777] = 1_000;
        check(&even, &one, &[1_000]);
    }
}
