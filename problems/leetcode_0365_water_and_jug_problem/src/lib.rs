//! LeetCode 365: Water and Jug Problem.
//! https://leetcode.com/problems/water-and-jug-problem/
//!
//! Dva suda bez oznaka, od x i y litara, i voda koje ima koliko treba. Sud
//! sme da se napuni do vrha, isprazni do kraja, ili prelije u drugi. Da li
//! u sudovima može da ostane ukupno tačno target litara?

pub mod common_divisor;
pub mod one_way;
pub mod states;

pub type Solution = fn(i32, i32, i32) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("states", states::can_measure_water),
    ("one_way", one_way::can_measure_water),
    ("common_divisor", common_divisor::can_measure_water),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(x: i32, y: i32, target: i32, expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(x, y, target), expected, "{name}: {x}, {y}, {target}");
        }
    }

    /// Uzor nezavisan od rešenja: skup dostižnih stanja se širi po celoj
    /// tabeli (a, b) dok god se nešto menja. `result[t]` je odgovor za t.
    fn reachable(x: usize, y: usize) -> Vec<bool> {
        let mut on = vec![vec![false; y + 1]; x + 1];
        on[0][0] = true;
        loop {
            let mut changed = false;
            for a in 0..=x {
                for b in 0..=y {
                    if !on[a][b] {
                        continue;
                    }
                    let sum = a + b;
                    let right = sum.min(y);
                    let left = sum.min(x);
                    let next = [
                        (x, b),
                        (a, y),
                        (0, b),
                        (a, 0),
                        (sum - right, right),
                        (left, sum - left),
                    ];
                    for (c, d) in next {
                        changed |= !on[c][d];
                        on[c][d] = true;
                    }
                }
            }
            if !changed {
                break;
            }
        }
        let mut result = vec![false; x + y + 1];
        for a in 0..=x {
            for b in 0..=y {
                result[a + b] |= on[a][b];
            }
        }
        result
    }

    #[test]
    fn leetcode_examples() {
        check(3, 5, 4, true);
        check(2, 6, 5, false);
        check(1, 2, 3, true);
    }

    #[test]
    fn borders() {
        // nula litara je već izmerena, i bez ijednog suda
        check(3, 5, 0, true);
        check(0, 0, 0, true);
        check(0, 0, 1, false);
        // oba puna suda, i litar više od toga
        check(4, 6, 10, true);
        check(4, 6, 11, false);
        check(4, 6, 12, false);
        // sud zapremine nula ne pomaže
        check(0, 5, 5, true);
        check(5, 0, 5, true);
        check(0, 5, 3, false);
        check(5, 0, 3, false);
        check(0, 5, 10, false);
        // jednaki sudovi
        check(4, 4, 4, true);
        check(4, 4, 8, true);
        check(4, 4, 2, false);
    }

    /// Svi sudovi do 14 litara i svi ciljevi, i dva preko zapremine.
    #[test]
    fn every_small_case() {
        for x in 0..=14 {
            for y in 0..=14 {
                let answers = reachable(x, y);
                for target in 0..=x + y + 2 {
                    let expected = answers.get(target) == Some(&true);
                    check(x as i32, y as i32, target as i32, expected);
                }
            }
        }
    }

    /// Pretraga nađe najviše 2 (x + y) stanja: bar jedan sud je pun ili
    /// prazan. Jednosmerno presipanje obiđe (x + y) / delilac količina.
    #[test]
    fn largest() {
        check(1_000, 999, 1, true);
        check(1_000, 999, 1_999, true);
        check(1_000, 999, 2_000, false);
        check(1_000, 998, 997, false);
        check(1_000, 1_000, 999, false);
        check(1, 1_000, 777, true);
        check(987, 610, 1_000, true);
        // starija, veća ograničenja
        check(104_597, 104_623, 123, true);
        check(999_999, 1_000_000, 1, true);
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: i32| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as i32
        };
        for _ in 0..3_000 {
            let scale = 1 + below(12);
            let (x, y) = (scale * below(80), scale * below(80));
            let target = below(x + y + 3);
            let expected = states::can_measure_water(x, y, target);
            check(x, y, target, expected);
        }
    }
}
