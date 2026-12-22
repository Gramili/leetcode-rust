//! LeetCode 96: Unique Binary Search Trees.
//! https://leetcode.com/problems/unique-binary-search-trees/
//!
//! Koliko ima različitih stabala pretrage sa brojevima od 1 do n.

pub mod formula;
pub mod paths;
pub mod recursive;
pub mod table;

pub type Solver = fn(i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("recursive", recursive::num_trees),
    ("table", table::num_trees),
    ("paths", paths::num_trees),
    ("formula", formula::num_trees),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Katalanovi brojevi od C(1) do C(19).
    const CATALAN: [i32; 19] = [
        1, 2, 5, 14, 42, 132, 429, 1430, 4862, 16796, 58786, 208012, 742900, 2674440, 9694845,
        35357670, 129644790, 477638700, 1767263190,
    ];

    /// Rekurziji bi za najveće n trebalo više sekundi, pa staje ranije.
    fn fast_enough(name: &str, n: i32) -> bool {
        name != "recursive" || n <= 13
    }

    #[test]
    fn leetcode_examples() {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(3), 5, "{name}");
            assert_eq!(solve(1), 1, "{name}");
        }
    }

    #[test]
    fn every_allowed_n() {
        for (name, solve) in SOLUTIONS {
            for (n, expected) in (1..).zip(CATALAN) {
                if fast_enough(name, n) {
                    assert_eq!(solve(n), expected, "{name}: {n}");
                }
            }
        }
    }

    /// Nezavisna provera: ubaci sve redosled brojeva u stablo i prebroj
    /// različita. Stablo je opisano redosledom koren, levo, desno.
    #[test]
    fn matches_insertion_orders() {
        fn shape(order: &[i32]) -> Vec<i32> {
            let Some((&root, rest)) = order.split_first() else {
                return vec![];
            };
            let (small, large): (Vec<i32>, Vec<i32>) = rest.iter().partition(|&&x| x < root);
            [vec![root], shape(&small), shape(&large)].concat()
        }
        fn orders(left: Vec<i32>, chosen: &mut Vec<i32>, out: &mut Vec<Vec<i32>>) {
            if left.is_empty() {
                out.push(shape(chosen));
            }
            for &x in &left {
                chosen.push(x);
                orders(
                    left.iter().copied().filter(|&y| y != x).collect(),
                    chosen,
                    out,
                );
                chosen.pop();
            }
        }
        for n in 1..=7 {
            let mut shapes = Vec::new();
            orders((1..=n).collect(), &mut Vec::new(), &mut shapes);
            shapes.sort_unstable();
            shapes.dedup();
            for (name, solve) in SOLUTIONS {
                assert_eq!(solve(n), shapes.len() as i32, "{name}: {n}");
            }
        }
    }

    /// Najveći proizvod pre deljenja ne staje u i32, pa ni u u32.
    #[test]
    fn product_needs_u64() {
        assert!(477_638_700_u64 * 74 > u64::from(u32::MAX));
        assert_eq!(477_638_700_u64 * 74 / 20, 1_767_263_190);
    }
}
