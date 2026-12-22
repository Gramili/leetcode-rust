//! LeetCode 59: Spiral Matrix II.
//! https://leetcode.com/problems/spiral-matrix-ii/
//!
//! Popuni tabelu n x n brojevima od 1 do n², redom kojim ide spirala.

pub mod inside_out;
pub mod ring_formula;
pub mod shrinking_bounds;
pub mod turn_on_filled;

pub type Solver = fn(i32) -> Vec<Vec<i32>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("inside_out", inside_out::generate_matrix),
    ("turn_on_filled", turn_on_filled::generate_matrix),
    ("shrinking_bounds", shrinking_bounds::generate_matrix),
    ("ring_formula", ring_formula::generate_matrix),
];

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn leetcode_examples() {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(3), [[1, 2, 3], [8, 9, 4], [7, 6, 5]], "{name}");
            assert_eq!(solve(1), [[1]], "{name}");
        }
    }

    #[test]
    fn even_side() {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(2), [[1, 2], [4, 3]], "{name}");
            assert_eq!(
                solve(4),
                [
                    [1, 2, 3, 4],
                    [12, 13, 14, 5],
                    [11, 16, 15, 6],
                    [10, 9, 8, 7]
                ],
                "{name}"
            );
        }
    }

    /// Bez poređenja sa drugim rešenjem: prati brojeve od 1 i proveri da je
    /// svaki sledeći na susednom polju, i da se skreće samo udesno.
    #[test]
    fn every_size_is_one_path() {
        for (name, solve) in SOLUTIONS {
            for n in 1..=20_i32 {
                let matrix = solve(n);
                let mut place = vec![(0, 0); (n * n) as usize];
                for (r, row) in matrix.iter().enumerate() {
                    assert_eq!(row.len(), n as usize, "{name} {n}");
                    for (c, &x) in row.iter().enumerate() {
                        place[x as usize - 1] = (r as i32, c as i32);
                    }
                }
                assert_eq!(place[0], (0, 0), "{name} {n}");
                let mut way = (0, 1);
                for pair in place.windows(2) {
                    let step = (pair[1].0 - pair[0].0, pair[1].1 - pair[0].1);
                    assert!(step == way || step == (way.1, -way.0), "{name} {n}");
                    way = step;
                }
            }
        }
    }
}
