//! LeetCode 447: Number of Boomerangs.
//! https://leetcode.com/problems/number-of-boomerangs/
//!
//! Bumerang je uređena trojka različitih tačaka (i, j, k) u kojoj je i
//! jednako udaljena od j i od k. Izbroj ih. Tačaka ima od 1 do 500, sve su
//! različite, a koordinate su od -10^4 do 10^4.

pub mod hash_count;
pub mod sorted;
pub mod stamped;
pub mod triples;

pub type Solution = fn(Vec<Vec<i32>>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("triples", triples::number_of_boomerangs),
    ("sorted", sorted::number_of_boomerangs),
    ("hash_count", hash_count::number_of_boomerangs),
    ("stamped", stamped::number_of_boomerangs),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(points: &[[i32; 2]], expected: i32) {
        for (name, solve) in SOLUTIONS {
            let input = points.iter().map(|p| p.to_vec()).collect();
            assert_eq!(solve(input), expected, "{name}: {points:?}");
        }
    }

    /// Uzor: doslovno sve uređene trojke, bez ikakve prečice.
    fn by_definition(points: &[[i32; 2]]) -> i32 {
        let distance = |a: [i32; 2], b: [i32; 2]| {
            i64::from(a[0] - b[0]).pow(2) + i64::from(a[1] - b[1]).pow(2)
        };
        let mut count = 0;
        for (i, &a) in points.iter().enumerate() {
            for (j, &b) in points.iter().enumerate() {
                for (k, &c) in points.iter().enumerate() {
                    let different = i != j && j != k && i != k;
                    count += i32::from(different && distance(a, b) == distance(a, c));
                }
            }
        }
        count
    }

    #[test]
    fn leetcode_examples() {
        check(&[[0, 0], [1, 0], [2, 0]], 2);
        check(&[[1, 1], [2, 2], [3, 3]], 2);
        check(&[[1, 1]], 0);
    }

    #[test]
    fn small_shapes() {
        check(&[[0, 0], [5, 7]], 0);
        // kvadrat: svaki vrh ima dva suseda na istom rastojanju
        check(&[[0, 0], [0, 1], [1, 0], [1, 1]], 8);
        // centar i četiri tačke oko njega: 4 · 3 iz centra, po 2 iz ostalih
        check(&[[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]], 20);
        // jedna grupa od m tačaka daje m(m - 1); ostala rastojanja su različita
        check(&[[0, 0], [5, 0], [3, 4], [-4, 3]], 6);
    }

    /// Rastojanja koja se razlikuju tek na devetoj cifri, i najveće moguće.
    #[test]
    fn far_corners() {
        // 20000² + 20000² = 800.000.000 staje u i32
        let corners = [
            [-10_000, -10_000],
            [10_000, 10_000],
            [-10_000, 10_000],
            [10_000, -10_000],
        ];
        check(&corners, 8);
        // 99.980.001 prema 99.980.002: koreni se razlikuju za 0,00005
        check(&[[0, 0], [9_999, 0], [9_999, 1]], 0);
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit) as i32
        };
        for round in 0..3_000 {
            let side = [3, 6, 30, 20_001][round % 4];
            let low = -below(side + 1).min(10_000);
            let mut points: Vec<[i32; 2]> = Vec::new();
            for _ in 0..1 + below(24) {
                let p = [low + below(side), low + below(side)];
                if p.iter().all(|c| c.abs() <= 10_000) && !points.contains(&p) {
                    points.push(p);
                }
            }
            if points.is_empty() {
                points.push([0, 0]);
            }
            check(&points, by_definition(&points));
        }
    }

    /// Najviše tačaka: puna mreža, gde ima najviše jednakih rastojanja, i
    /// prava. Uzor broji rastojanja u uređenoj mapi.
    #[test]
    fn largest_allowed() {
        let grid: Vec<[i32; 2]> = (0..500).map(|i| [i % 25, i / 25]).collect();
        let mut expected = 0;
        for a in &grid {
            let mut groups = std::collections::BTreeMap::new();
            for b in grid.iter().filter(|b| *b != a) {
                let d = (a[0] - b[0]).pow(2) + (a[1] - b[1]).pow(2);
                *groups.entry(d).or_insert(0) += 1;
            }
            expected += groups.values().map(|m| m * (m - 1)).sum::<i32>();
        }
        check(&grid, expected);
        // na pravoj svaka tačka ima najviše po jedan par na svakom rastojanju
        let line: Vec<[i32; 2]> = (0..500).map(|i| [i, 0]).collect();
        check(&line, 2 * 2 * (0..250).sum::<i32>());
    }
}
