//! LeetCode 261: Graph Valid Tree.
//! https://leetcode.com/problems/graph-valid-tree/
//!
//! Dato je n čvorova, od 0 do n - 1, i spisak neusmerenih veza. Da li čine
//! stablo? n je od 1 do 2.000, veza je od 0 do 5.000, nijedna se ne ponavlja
//! i nijedna ne spaja čvor sa samim sobom.

pub mod peel_leaves;
pub mod trace_parent;
pub mod union_find;

pub type Solver = fn(i32, Vec<Vec<i32>>) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("trace_parent", trace_parent::valid_tree),
    ("union_find", union_find::valid_tree),
    ("peel_leaves", peel_leaves::valid_tree),
];

#[cfg(test)]
mod tests {
    use super::*;

    type Edges = [(usize, usize)];

    fn check(n: usize, edges: &Edges, expected: bool) {
        let input: Vec<Vec<i32>> = edges.iter().map(|e| vec![e.0 as i32, e.1 as i32]).collect();
        for (name, solve) in SOLUTIONS {
            let got = solve(n as i32, input.clone());
            assert_eq!(got, expected, "{name}: n={n}, {edges:?}");
        }
    }

    /// Po definiciji: između svaka dva čvora postoji tačno jedan put koji
    /// ne ponavlja čvorove. Radi samo za mali n.
    fn reference(n: usize, edges: &Edges) -> bool {
        fn paths(edges: &Edges, here: usize, goal: usize, used: usize) -> usize {
            if here == goal {
                return 1;
            }
            let ends = edges.iter().flat_map(|&(a, b)| [(a, b), (b, a)]);
            ends.filter(|&(a, b)| a == here && used >> b & 1 == 0)
                .map(|(_, b)| paths(edges, b, goal, used | 1 << b))
                .sum()
        }
        (0..n).all(|a| (a + 1..n).all(|b| paths(edges, a, b, 1 << a) == 1))
    }

    #[test]
    fn leetcode_examples() {
        check(5, &[(0, 1), (0, 2), (0, 3), (1, 4)], true);
        check(5, &[(0, 1), (1, 2), (2, 3), (1, 3), (1, 4)], false);
    }

    #[test]
    fn small_and_tricky() {
        check(1, &[], true);
        check(2, &[], false);
        check(2, &[(1, 0)], true);
        // Broj veza je tačan, a ipak nije stablo.
        check(4, &[(0, 1), (1, 2), (2, 0)], false);
        // Čvor 0 je sam, a krug je negde drugde.
        check(4, &[(1, 2), (2, 3), (3, 1)], false);
        // Početni primer sa stranice.
        let edges = [(6, 0), (0, 1), (4, 5), (1, 2), (2, 3), (3, 1)];
        check(7, &edges, false);
    }

    /// Svi grafovi do pet čvorova, dakle i svaki mogući oblik stabla.
    #[test]
    fn every_small_graph() {
        for (n, trees) in [(1, 1), (2, 1), (3, 3), (4, 16), (5, 125)] {
            let all: Vec<_> = (0..n).flat_map(|b| (0..b).map(move |a| (a, b))).collect();
            let mut found = 0;
            for set in 0..1_usize << all.len() {
                let edges: Vec<_> = (0..all.len())
                    .filter(|i| set >> i & 1 == 1)
                    .map(|i| all[i])
                    .collect();
                let expected = reference(n, &edges);
                found += usize::from(expected);
                check(n, &edges, expected);
            }
            // Kejlijeva formula: stabala sa n imenovanih čvorova je n^(n-2).
            assert_eq!(found, trees, "n={n}");
        }
    }

    /// Slučajna stabla do granice, pa ista stabla sa jednom vezom premeštenom.
    #[test]
    fn random_up_to_the_limit() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for round in 0..300 {
            let n = if round < 20 { 2_000 } else { 4 + below(60) };
            let mut names: Vec<usize> = (0..n).collect();
            for i in (1..n).rev() {
                names.swap(i, below(i + 1));
            }
            let up: Vec<usize> = (0..n).map(|v| below(v.max(1))).collect();
            let mut edges: Vec<_> = (1..n).map(|v| (names[v], names[up[v]])).collect();
            for i in (1..edges.len()).rev() {
                edges.swap(i, below(i + 1));
            }
            check(n, &edges, true);
            // Jedna veza manje: dva dela.
            let cut = edges.pop().expect("bar tri veze");
            check(n, &edges, false);
            // Umesto nje veza unutar dela u kom je njen kraj: krug, a broj
            // veza je opet n - 1. Bira se čvor na rastojanju dva.
            let near = |v: usize| -> Vec<usize> {
                let ends = edges.iter().flat_map(|&(a, b)| [(a, b), (b, a)]);
                ends.filter(|e| e.0 == v).map(|e| e.1).collect()
            };
            let two = [cut.0, cut.1].into_iter().find_map(|v| {
                let far = near(v).into_iter().flat_map(near);
                far.filter(|&w| w != v).map(|w| (v, w)).next()
            });
            if let Some(extra) = two {
                edges.push(extra);
                check(n, &edges, false);
                edges.push(cut);
                check(n, &edges, false);
            }
        }
    }

    #[test]
    fn largest_shapes() {
        let n = 2_000;
        let chain: Vec<_> = (1..n).map(|v| (v - 1, v)).collect();
        check(n, &chain, true);
        let star: Vec<_> = (0..n - 1).map(|v| (n - 1, v)).collect();
        check(n, &star, true);
        check(n, &[chain.clone(), vec![(0, n - 1)]].concat(), false);
        // Najviše veza: 5.000.
        let more = (0..n - 2)
            .map(|v| (v, v + 2))
            .chain((0..n - 3).map(|v| (v, v + 3)));
        let full: Vec<_> = chain.into_iter().chain(more).take(5_000).collect();
        assert_eq!(full.len(), 5_000);
        check(n, &full, false);
    }
}
