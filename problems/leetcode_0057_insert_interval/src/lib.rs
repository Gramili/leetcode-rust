//! LeetCode 57: Insert Interval.
//! https://leetcode.com/problems/insert-interval/
//!
//! Ubaci interval u uređen spisak razdvojenih, i spoji šta dodiruje.

pub mod append_merge;
pub mod three_parts;
pub mod two_searches;

pub type Solver = fn(Vec<Vec<i32>>, Vec<i32>) -> Vec<Vec<i32>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("append_merge", append_merge::insert),
    ("three_parts", three_parts::insert),
    ("two_searches", two_searches::insert),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(intervals: &[[i32; 2]], new: [i32; 2], expected: &[[i32; 2]]) {
        for (name, solve) in SOLUTIONS {
            let list = intervals.iter().map(|it| it.to_vec()).collect();
            let got = solve(list, new.to_vec());
            assert_eq!(got, expected, "{name}: {intervals:?} + {new:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[[1, 3], [6, 9]], [2, 5], &[[1, 5], [6, 9]]);
        check(
            &[[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]],
            [4, 8],
            &[[1, 2], [3, 10], [12, 16]],
        );
    }

    #[test]
    fn empty_list() {
        check(&[], [5, 7], &[[5, 7]]);
    }

    /// Ništa se ne spaja: ispred svih, iza svih i u rupu.
    #[test]
    fn nothing_to_join() {
        let list = [[3, 5], [10, 12]];
        check(&list, [0, 2], &[[0, 2], [3, 5], [10, 12]]);
        check(&list, [13, 13], &[[3, 5], [10, 12], [13, 13]]);
        check(&list, [6, 9], &[[3, 5], [6, 9], [10, 12]]);
    }

    /// Dodir na samoj granici spaja, i levo i desno.
    #[test]
    fn touching_ends() {
        check(&[[1, 3], [6, 9]], [3, 6], &[[1, 9]]);
        check(&[[1, 3], [6, 9]], [0, 1], &[[0, 3], [6, 9]]);
        check(&[[1, 3], [6, 9]], [9, 11], &[[1, 3], [6, 11]]);
    }

    #[test]
    fn one_inside_another() {
        check(&[[1, 9]], [3, 4], &[[1, 9]]);
        check(&[[2, 3], [5, 6]], [0, 9], &[[0, 9]]);
        check(&[[0, 0], [2, 100_000]], [0, 100_000], &[[0, 100_000]]);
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
        let spans = |covered: &[bool]| {
            let (mut found, mut from) = (Vec::new(), None);
            for (at, &on) in covered.iter().enumerate() {
                match (on, from) {
                    (true, None) => from = Some(at),
                    (false, Some(start)) => {
                        found.push([start as i32 / 2, (at as i32 - 1) / 2]);
                        from = None;
                    }
                    _ => {}
                }
            }
            found
        };
        for _ in 0..1_000 {
            let mut covered = [false; 90];
            let mut paint = |start: i32, end: i32| {
                covered[2 * start as usize..=2 * end as usize].fill(true);
                spans(&covered)
            };
            let mut list = Vec::new();
            for _ in 0..next(8) {
                let start = next(30);
                list = paint(start, start + next(4));
            }
            let start = next(30);
            let new = [start, start + next(12)];
            let expected = paint(new[0], new[1]);
            check(&list, new, &expected);
        }
    }
}
