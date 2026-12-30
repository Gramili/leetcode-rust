//! LeetCode 473: Matchsticks to Square.
//! https://leetcode.com/problems/matchsticks-to-square/
//!
//! Da li od svih datih štapića može da se složi kvadrat. Štapići se ne lome,
//! i svaki mora da se upotrebi tačno jednom. Ima ih od 1 do 15, a dužine su
//! od 1 do 10^8.

pub mod backtracking;
pub mod halves;
pub mod remembered;
pub mod subset_table;

pub type Solution = fn(Vec<i32>) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("backtracking", backtracking::makesquare),
    ("subset_table", subset_table::makesquare),
    ("halves", halves::makesquare),
    ("remembered", remembered::makesquare),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(sticks: &[i32], expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(sticks.to_vec()), expected, "{name}: {sticks:?}");
        }
    }

    /// Nezavisan uzor: svaki raspored štapića po stranama, bez odsecanja.
    fn by_definition(sticks: &[i32]) -> bool {
        (0..4_usize.pow(sticks.len() as u32)).any(|mut code| {
            let mut sides = [0; 4];
            for len in sticks {
                sides[code % 4] += len;
                code /= 4;
            }
            sides.iter().all(|s| *s == sides[0])
        })
    }

    /// Uzor za velike ulaze: svi mogući ostaci četiri strane, uređeni.
    fn by_states(sticks: &[i32]) -> bool {
        let total: i32 = sticks.iter().sum();
        let mut states = std::collections::HashSet::from([[0; 4]]);
        for len in sticks {
            let mut next = std::collections::HashSet::new();
            for state in &states {
                for i in 0..4 {
                    let mut sides = *state;
                    sides[i] += len;
                    if 4 * i64::from(sides[i]) <= i64::from(total) {
                        sides.sort_unstable();
                        next.insert(sides);
                    }
                }
            }
            states = next;
        }
        // svi su smešteni, a nijedna strana ne prelazi četvrtinu
        total % 4 == 0 && !states.is_empty()
    }

    fn random() -> impl FnMut(usize) -> usize {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 1, 2, 2, 2], true);
        check(&[3, 3, 3, 3, 4], false);
    }

    #[test]
    fn borders() {
        check(&[1], false);
        check(&[4], false); // zbir je deljiv sa 4, a štapić je samo jedan
        check(&[2, 2], false);
        check(&[4, 4, 4], false);
        check(&[7, 7, 7, 7], true);
        check(&[1, 1, 1, 5], false); // 5 je duže od strane 2
        check(&[5, 5, 5, 5, 4], false);
        check(&[1, 1, 1, 1, 1, 1, 1, 1], true);
        check(&[1, 1, 1, 1, 1, 1], false); // zbir 6
        // najduži koji staje, svaki put, ne uspeva
        check(
            &[5, 5, 4, 3, 3, 3, 3, 2],
            by_definition(&[5, 5, 4, 3, 3, 3, 3, 2]),
        );
    }

    #[test]
    fn every_small_input() {
        let mut found = 0;
        for code in 0..6_usize.pow(6) {
            let sticks: Vec<i32> = (0..6)
                .map(|k| (code / 6_usize.pow(k) % 6) as i32)
                .filter(|&x| x > 0)
                .collect();
            let total: i32 = sticks.iter().sum();
            if sticks.is_empty() || total % 4 != 0 {
                continue;
            }
            let expected = by_definition(&sticks);
            assert_eq!(by_states(&sticks), expected);
            found += usize::from(expected);
            check(&sticks, expected);
        }
        assert!(found > 500, "{found}");
    }

    #[test]
    fn small_random() {
        let mut below = random();
        for round in 0..600 {
            let widest = [3, 8, 20][round % 3];
            let mut sticks: Vec<i32> = (0..=below(9)).map(|_| 1 + below(widest) as i32).collect();
            let total: i32 = sticks.iter().sum();
            sticks[0] += (4 - total % 4) % 4;
            check(&sticks, by_definition(&sticks));
        }
    }

    #[test]
    fn large_random() {
        let mut below = random();
        let mut found = 0;
        for round in 0..400 {
            let widest = [4, 12, 40, 100][round % 4];
            let n = 15 - below(3);
            let mut sticks: Vec<i32> = (0..n).map(|_| 1 + below(widest) as i32).collect();
            let total: i32 = sticks.iter().sum();
            sticks[0] += (4 - total % 4) % 4;
            let expected = by_states(&sticks);
            found += usize::from(expected);
            check(&sticks, expected);
        }
        assert!((50..390).contains(&found), "{found}");
    }

    /// Isečen kvadrat, izmešan: odgovor je uvek da, i za najveće dužine.
    #[test]
    fn cut_squares() {
        let mut below = random();
        for side in [10, 1_000, 100_000_000] {
            for _ in 0..50 {
                let mut sticks = Vec::new();
                for cuts in [3, 2, 3, 3] {
                    let mut at: Vec<i32> = (0..cuts).map(|_| below(side + 1) as i32).collect();
                    at.extend([0, side as i32]);
                    at.sort_unstable();
                    sticks.extend(at.windows(2).map(|w| w[1] - w[0]).filter(|x| *x > 0));
                }
                for i in (1..sticks.len()).rev() {
                    sticks.swap(i, below(i + 1));
                }
                assert!(sticks.len() <= 15);
                check(&sticks, true);
            }
        }
    }

    #[test]
    fn largest_inputs() {
        const TOP: i32 = 100_000_000;
        check(&[TOP; 15], false); // zbir je 1,5 milijardi, staje u i32
        check(&[TOP; 12], true);
        check(&[TOP; 14], false);
        let mut sticks = [TOP; 15];
        sticks[12..].fill(TOP / 3);
        check(&sticks, false);
    }

    /// Najteži ulazi nađeni penjanjem po broju poziva; isti su u merenju.
    #[test]
    fn hard_inputs() {
        for sticks in [
            [
                156, 154, 152, 155, 149, 150, 158, 151, 165, 149, 176, 160, 300, 153, 308,
            ],
            [24, 29, 6, 12, 20, 8, 10, 33, 26, 14, 22, 2, 18, 16, 4],
        ] {
            assert_eq!(sticks.iter().sum::<i32>() % 4, 0);
            assert!(!by_states(&sticks));
            check(&sticks, false);
        }
    }
}
