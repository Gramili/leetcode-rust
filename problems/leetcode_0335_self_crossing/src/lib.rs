//! LeetCode 335: Self Crossing.
//! https://leetcode.com/problems/self-crossing/
//!
//! Iz tačke (0, 0) se ide distance[0] na sever, pa distance[1] na zapad, pa
//! na jug, pa na istok, i tako u krug, uvek ulevo. Da li put negde seče ili
//! dodirne samog sebe? Deonica je od 1 do 10^5, svaka dužine 1 do 10^5.

pub mod every_pair;
pub mod three_shapes;
pub mod two_phases;

pub type Solution = fn(Vec<i32>) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("every_pair", every_pair::is_self_crossing),
    ("three_shapes", three_shapes::is_self_crossing),
    ("two_phases", two_phases::is_self_crossing),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;

    fn check(distance: &[i32], expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(distance.to_vec()), expected, "{name}: {distance:?}");
        }
    }

    /// Uzor: hod tačku po tačku, i skup svih posećenih.
    fn expected(distance: &[i32]) -> bool {
        let (mut x, mut y) = (0, 0);
        let mut seen = HashSet::from([(0, 0)]);
        for (i, &d) in distance.iter().enumerate() {
            let (dx, dy) = [(0, 1), (-1, 0), (0, -1), (1, 0)][i % 4];
            for _ in 0..d {
                x += dx;
                y += dy;
                if !seen.insert((x, y)) {
                    return true;
                }
            }
        }
        false
    }

    #[test]
    fn leetcode_examples() {
        check(&[2, 1, 1, 2], true);
        check(&[1, 2, 3, 4], false);
        check(&[1, 1, 1, 2, 1], true);
    }

    #[test]
    fn small_and_tricky() {
        check(&[1], false);
        check(&[5, 5, 5], false);
        // dodir početne tačke je presek
        check(&[1, 1, 1, 1], true);
        // peta deonica naleže na prvu, pa tek je dodirne
        check(&[1, 1, 2, 1, 1], true);
        check(&[1, 1, 3, 1, 1], false);
        // početni primer: sedma seče drugu
        check(&[1, 2, 3, 4, 5, 3, 3], true);
        check(&[1, 2, 3, 4, 5, 3, 1], false);
        check(&[1, 2, 3, 4, 5, 1, 3], false);
    }

    /// Svi nizovi do sedam deonica, sa dužinama od 1 do 4.
    #[test]
    fn every_short_walk() {
        for n in 1..=7 {
            for code in 0..4_u32.pow(n) {
                let distance: Vec<i32> = (0..n).map(|k| (code >> (2 * k) & 3) as i32 + 1).collect();
                check(&distance, expected(&distance));
            }
        }
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as i32
        };
        let mut yes = 0;
        for _ in 0..20_000 {
            // prvo širenje pa skupljanje, sa ponekom greškom, da put potraje
            let grow = below(9) as usize;
            let mut distance = vec![1 + below(4), 1 + below(4)];
            for i in 2..grow + 2 {
                distance.push(distance[i - 2] + 1 + below(3));
            }
            for i in grow + 2..grow + 2 + below(8) as usize {
                let most = distance[i - 2];
                distance.push((most - below(4) + i32::from(below(6) == 0)).max(1));
            }
            let answer = expected(&distance);
            yes += u32::from(answer);
            check(&distance, answer);
        }
        assert!((4_000..16_000).contains(&yes), "{yes}");
    }

    #[test]
    fn largest() {
        let n = 100_000;
        let grow: Vec<i32> = (0..n).map(|i| i / 2 + 1).collect();
        let shrink: Vec<i32> = grow.iter().rev().copied().collect();
        // najveće dozvoljene dužine: četvrta deonica dodirne početak
        let square = vec![100_000; n as usize];
        for solve in [three_shapes::is_self_crossing, two_phases::is_self_crossing] {
            assert!(!solve(grow.clone()));
            assert!(!solve(shrink.clone()));
            assert!(solve(square.clone()));
            let mut last = shrink.clone();
            last[n as usize - 1] = 5;
            assert!(solve(last));
        }
    }
}
