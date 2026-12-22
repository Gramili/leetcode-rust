//! LeetCode 56: Merge Intervals.
//! https://leetcode.com/problems/merge-intervals/
//!
//! Spoji sve intervale koji se preklapaju ili dodiruju.

pub mod absorb;
pub mod events;
pub mod reach_table;
pub mod sort_merge;

pub type Solver = fn(Vec<Vec<i32>>) -> Vec<Vec<i32>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("absorb", absorb::merge),
    ("events", events::merge),
    ("reach_table", reach_table::merge),
    ("sort_merge", sort_merge::merge),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(intervals: &[[i32; 2]], expected: &[[i32; 2]]) {
        for (name, solve) in SOLUTIONS {
            let got = solve(intervals.iter().map(|it| it.to_vec()).collect());
            assert_eq!(got, expected, "{name}: {intervals:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(
            &[[1, 3], [2, 6], [8, 10], [15, 18]],
            &[[1, 6], [8, 10], [15, 18]],
        );
        check(&[[1, 4], [4, 5]], &[[1, 5]]); // dodir je dovoljan
        check(&[[4, 7], [1, 4]], &[[1, 7]]); // ulaz nije uređen
    }

    /// Kraj kraćeg unutar dužeg ne sme da skrati celinu.
    #[test]
    fn one_inside_another() {
        check(&[[1, 10], [2, 3]], &[[1, 10]]);
        check(&[[2, 3], [1, 10], [4, 5]], &[[1, 10]]);
        check(&[[1, 4], [1, 9], [1, 2]], &[[1, 9]]); // isti početak
    }

    /// Susedni celi brojevi nisu dodir: između 2 i 3 je prazno.
    #[test]
    fn neighbours_stay_apart() {
        check(&[[3, 4], [1, 2]], &[[1, 2], [3, 4]]);
    }

    /// Interval sme da bude i jedna tačka, i da počinje od nule.
    #[test]
    fn single_points() {
        check(&[[0, 0]], &[[0, 0]]);
        check(&[[5, 5], [0, 0], [5, 5]], &[[0, 0], [5, 5]]);
        check(&[[2, 4], [4, 4], [0, 2]], &[[0, 4]]);
    }

    /// Jedan na kraju spaja sve što je do tada bilo odvojeno.
    #[test]
    fn last_one_joins_all() {
        check(&[[0, 1], [3, 4], [6, 7], [1, 6]], &[[0, 7]]);
        check(&[[0, 10_000], [10_000, 10_000]], &[[0, 10_000]]);
    }

    /// Poređenje sa bojenjem ose u polovinama, gde je 2x broj, a 2x + 1
    /// prostor između x i x + 1.
    #[test]
    fn random_inputs() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state % limit) as i32
        };
        for _ in 0..1_000 {
            let intervals: Vec<[i32; 2]> = (0..next(9))
                .map(|_| {
                    let start = next(25);
                    [start, start + next(6)]
                })
                .collect();
            let mut covered = [false; 70];
            for &[start, end] in &intervals {
                covered[2 * start as usize..=2 * end as usize].fill(true);
            }
            let mut expected = Vec::new();
            let mut from = None;
            for (at, &on) in covered.iter().enumerate() {
                match (on, from) {
                    (true, None) => from = Some(at),
                    (false, Some(start)) => {
                        expected.push([start as i32 / 2, (at as i32 - 1) / 2]);
                        from = None;
                    }
                    _ => {}
                }
            }
            check(&intervals, &expected);
        }
    }
}
