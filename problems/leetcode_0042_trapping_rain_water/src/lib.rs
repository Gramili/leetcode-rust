//! LeetCode 42: Trapping Rain Water.
//! https://leetcode.com/problems/trapping-rain-water/
//!
//! Date su visine stubova širine 1, jedan do drugog. Vrati koliko jedinica
//! vode ostane između njih posle kiše.

pub mod brute_force;
pub mod monotonic_stack;
pub mod prefix_maxima;
pub mod toward_highest;
pub mod two_pointers;

pub type Solver = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 5] = [
    ("brute_force", brute_force::trap),
    ("prefix_maxima", prefix_maxima::trap),
    ("monotonic_stack", monotonic_stack::trap),
    ("two_pointers", two_pointers::trap),
    ("toward_highest", toward_highest::trap),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(height: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(height.to_vec()), expected, "{name}: {height:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1], 6);
        check(&[4, 2, 0, 3, 2, 5], 9);
    }

    #[test]
    fn nothing_to_hold() {
        check(&[5], 0);
        check(&[0, 0, 0], 0);
        check(&[1, 2, 3, 4], 0);
        check(&[4, 3, 2, 1], 0);
        check(&[1, 4, 2], 0);
    }

    #[test]
    fn one_basin() {
        check(&[3, 0, 3], 3);
        check(&[3, 0, 0, 2], 4);
        check(&[2, 0, 0, 3], 4);
        check(&[5, 1, 2, 1, 5], 11);
    }

    #[test]
    fn several_highest() {
        check(&[2, 0, 2, 0, 2], 4);
        check(&[1, 3, 1, 3, 0, 1], 3);
    }

    /// Najveći ulaz koji zadatak dozvoljava; zbir jedva staje u `i32`.
    #[test]
    fn largest_answer() {
        let mut height = vec![0; 20_000];
        (height[0], height[19_999]) = (100_000, 100_000);
        // Gruba sila bi ovde trajala nekoliko sekundi, pa se preskače.
        for (name, solve) in &SOLUTIONS[1..] {
            assert_eq!(solve(height.clone()), 1_999_800_000, "{name}");
        }
    }

    /// Svaki niz do 7 stubova visine do 3, proveren nivo po nivo.
    #[test]
    fn every_short_array() {
        for len in 1..=7_u32 {
            for code in 0..4_i32.pow(len) {
                let height: Vec<i32> = (0..len).map(|i| code / 4_i32.pow(i) % 4).collect();
                let mut water = 0;
                for level in 1..=3 {
                    // Na ovom nivou je voda svuda između prvog i poslednjeg
                    // stuba koji do njega stiže, osim u samim stubovima.
                    let reach = |h: &i32| *h >= level;
                    if let (Some(a), Some(b)) = (
                        height.iter().position(reach),
                        height.iter().rposition(reach),
                    ) {
                        water += height[a..=b].iter().filter(|h| !reach(h)).count();
                    }
                }
                check(&height, water as i32);
            }
        }
    }
}
