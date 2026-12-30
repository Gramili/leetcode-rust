//! LeetCode 356: Line Reflection.
//! https://leetcode.com/problems/line-reflection/
//!
//! Date su tačke u ravni, neke možda više puta. Da li postoji uspravna
//! prava oko koje se skup tačaka preslika tačno u samog sebe?
//! Do 10^4 tačaka, koordinate od -10^8 do 10^8.

pub mod brute_force;
pub mod hash_set;
pub mod sorted_rows;

pub type Solution = fn(Vec<Vec<i32>>) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("brute_force", brute_force::is_reflected),
    ("sorted_rows", sorted_rows::is_reflected),
    ("hash_set", hash_set::is_reflected),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::BTreeSet;

    fn check(points: &[(i32, i32)], expected: bool) {
        let input: Vec<Vec<i32>> = points.iter().map(|p| vec![p.0, p.1]).collect();
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(input.clone()), expected, "{name}: {points:?}");
        }
    }

    /// Uzor koji ne zna ništa o krajnjim tačkama: isproba svaku osu oko
    /// koje prva tačka uopšte ima par, i preslika ceo skup.
    fn expected(points: &[(i32, i32)]) -> bool {
        let set: BTreeSet<_> = points.iter().copied().collect();
        let first = points[0];
        points.iter().any(|q| {
            let sum = first.0 + q.0;
            let image: BTreeSet<_> = set.iter().map(|&(x, y)| (sum - x, y)).collect();
            image == set
        })
    }

    #[test]
    fn leetcode_examples() {
        check(&[(1, 1), (-1, 1)], true);
        check(&[(1, 1), (-1, -1)], false);
    }

    #[test]
    fn repeated_and_on_axis() {
        check(&[(5, -3)], true);
        check(&[(5, -3), (5, -3)], true);
        // ponavljanje samo sa jedne strane ne menja skup
        check(&[(0, 0), (0, 0), (0, 0), (4, 0)], true);
        // sve na osi, na raznim visinama
        check(&[(2, 1), (2, 5), (2, -7)], true);
        // na osi i sa strane
        check(&[(1, 1), (3, 1), (2, 9), (2, 1)], true);
        // sama tačka na pogrešnom mestu
        check(&[(1, 1), (3, 1), (1, 9)], false);
    }

    #[test]
    fn half_axis_and_negative() {
        // osa na 0,5, pa na -0,5
        check(&[(0, 0), (1, 0)], true);
        check(&[(-1, 0), (0, 0)], true);
        check(&[(-4, 2), (3, 2), (-1, 7), (0, 7)], true);
        check(&[(-4, 2), (3, 2), (-1, 7), (1, 7)], false);
    }

    /// Zbir x u svakom redu se slaže, a skup ipak nije simetričan.
    #[test]
    fn balanced_but_not_symmetric() {
        check(&[(0, 0), (10, 0), (1, 1), (4, 1), (10, 1)], false);
    }

    #[test]
    fn largest_coordinates() {
        let m = 100_000_000;
        check(&[(-m, m), (m, m), (0, -m)], true);
        check(&[(m, 0), (m, 1)], true);
        check(&[(-m, 0), (-m, 1)], true);
        check(&[(m - 1, 0), (m, 0), (m, 1)], false);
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
        let mut yes = 0;
        for round in 0..30_000 {
            let (wide, high) = (1 + below(7), 1 + below(4));
            let mut points: Vec<_> = (0..1 + below(7))
                .map(|_| (below(wide) - 3, below(high)))
                .collect();
            if round % 2 == 0 {
                // preslikaj sve oko slučajne ose, pa ponekad jednu izbaci
                let sum = below(9) - 4;
                let twins: Vec<_> = points.iter().map(|p| (sum - p.0, p.1)).collect();
                points.extend(twins);
                if below(3) == 0 {
                    points.swap_remove(below(points.len() as i32) as usize);
                }
            }
            let answer = expected(&points);
            yes += usize::from(answer);
            check(&points, answer);
        }
        assert!(yes > 5_000, "simetričnih je samo {yes}");
    }

    /// Najviše tačaka; jedna pomerena je dovoljna da odgovor bude „ne“.
    #[test]
    fn longest() {
        let mut points: Vec<_> = (0..5_000)
            .flat_map(|i| {
                let (x, y) = (1 + i * 19_997, i % 71 - 35);
                [(x, y), (7 - x, y)]
            })
            .collect();
        check(&points, true);
        points[4_321].1 += 100;
        check(&points, false);
    }
}
