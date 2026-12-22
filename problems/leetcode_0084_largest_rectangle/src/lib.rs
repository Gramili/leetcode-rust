//! LeetCode 84: Largest Rectangle in Histogram.
//! https://leetcode.com/problems/largest-rectangle-in-histogram/
//!
//! Date su visine stubova širine 1, jedan do drugog. Vrati površinu
//! najvećeg pravougaonika koji ceo staje unutar stubova.

pub mod brute_force;
pub mod divide_conquer;
pub mod nearest_smaller;
pub mod one_pass;

pub type Solver = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::largest_rectangle_area),
    ("divide_conquer", divide_conquer::largest_rectangle_area),
    ("nearest_smaller", nearest_smaller::largest_rectangle_area),
    ("one_pass", one_pass::largest_rectangle_area),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(heights: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(heights.to_vec()), expected, "{name}: {heights:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[2, 1, 5, 6, 2, 3], 10);
        check(&[2, 4], 4);
    }

    #[test]
    fn edges() {
        check(&[0], 0);
        check(&[7], 7);
        check(&[0, 0, 0], 0);
        check(&[3, 0, 3], 3);
        check(&[4, 4, 4], 12);
        check(&[2, 1, 2], 3);
    }

    #[test]
    fn rising_and_falling() {
        check(&[1, 2, 3, 4, 5], 9);
        check(&[5, 4, 3, 2, 1], 9);
        check(&[1, 3, 5, 3, 1], 9);
    }

    /// Jednake visine: površinu cele grupe mora da nađe bar jedan od njih.
    #[test]
    fn equal_heights() {
        check(&[2, 3, 2, 3, 2], 10);
        check(&[3, 1, 3, 3, 1, 3], 6);
    }

    /// Najveći ulazi koje zadatak dozvoljava. Gruba sila se preskače, jer bi
    /// bez optimizacije trajala minutima.
    #[test]
    fn largest_input() {
        let n = 100_000;
        let flat = vec![10_000; n];
        let up: Vec<i32> = (0..n as i32).map(|i| i / 10).collect();
        let down: Vec<i32> = up.iter().rev().copied().collect();
        // Visina h pokriva sve od mesta 10h: h · (100.000 − 10h).
        let slope = 5_000 * 50_000;
        for (name, solve) in &SOLUTIONS[1..] {
            assert_eq!(solve(flat.clone()), 1_000_000_000, "{name}");
            assert_eq!(solve(up.clone()), slope, "{name}");
            assert_eq!(solve(down.clone()), slope, "{name}");
        }
    }

    /// Svaki niz do 7 stubova visine do 3. Očekivano se računa po visinama:
    /// najduži neprekidan deo stubova koji dostižu visinu h, puta h.
    #[test]
    fn every_short_array() {
        for len in 1..=7_u32 {
            for code in 0..4_i32.pow(len) {
                let heights: Vec<i32> = (0..len).map(|i| code / 4_i32.pow(i) % 4).collect();
                let expected = (1..=3)
                    .map(|h| {
                        let runs = heights.split(|&x| x < h);
                        h * runs.map(<[i32]>::len).max().unwrap() as i32
                    })
                    .max()
                    .unwrap();
                check(&heights, expected);
            }
        }
    }
}
