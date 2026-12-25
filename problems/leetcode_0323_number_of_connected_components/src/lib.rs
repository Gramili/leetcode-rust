//! LeetCode 323: Number of Connected Components in an Undirected Graph.
//! https://leetcode.com/problems/number-of-connected-components-in-an-undirected-graph/
//!
//! Dato je n čvorova, od 0 do n - 1, i spisak neusmerenih veza. Koliko ima
//! povezanih delova? n je od 1 do 2.000, veza je od 1 do 5.000, nijedna se
//! ne ponavlja i nijedna ne spaja čvor sa samim sobom.

pub mod relabel;
pub mod union_find;
pub mod walk;

pub type Solver = fn(i32, Vec<Vec<i32>>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("relabel", relabel::count_components),
    ("walk", walk::count_components),
    ("union_find", union_find::count_components),
];

#[cfg(test)]
mod tests {
    use super::*;

    type Edges = [(usize, usize)];

    fn check(n: usize, edges: &Edges, expected: usize) {
        let input: Vec<Vec<i32>> = edges.iter().map(|e| vec![e.0 as i32, e.1 as i32]).collect();
        for (name, solve) in SOLUTIONS {
            let got = solve(n as i32, input.clone());
            assert_eq!(got, expected as i32, "{name}: n={n}, {edges:?}");
        }
    }

    /// Najprostiji oblik: svaki čvor pamti najmanji broj do kog se stiže,
    /// i to se širi vezama dok se nešto menja. Delova je koliko i čvorova
    /// koji su ostali na svom broju.
    fn reference(n: usize, edges: &Edges) -> usize {
        let mut least: Vec<usize> = (0..n).collect();
        loop {
            let before = least.clone();
            for &(a, b) in edges {
                let m = least[a].min(least[b]);
                (least[a], least[b]) = (m, m);
            }
            if least == before {
                return (0..n).filter(|&v| least[v] == v).count();
            }
        }
    }

    #[test]
    fn leetcode_examples() {
        check(5, &[(0, 1), (1, 2), (3, 4)], 2);
        check(5, &[(0, 1), (1, 2), (2, 3), (3, 4)], 1);
    }

    #[test]
    fn small_and_tricky() {
        check(1, &[], 1);
        check(4, &[], 4);
        check(2, &[(1, 0)], 1);
        // Krug ne smanjuje broj delova: n - e bi ovde dalo 1.
        check(4, &[(0, 1), (1, 2), (2, 0)], 2);
        // Dva kruga: n - e bi dalo nulu.
        check(6, &[(0, 1), (1, 2), (2, 0), (3, 4), (4, 5), (5, 3)], 2);
        // Početni primer sa stranice.
        let edges = [(0, 4), (1, 5), (6, 3), (4, 6), (0, 3), (5, 2)];
        check(8, &edges, 3);
    }

    /// Svi grafovi do pet čvorova.
    #[test]
    fn every_small_graph() {
        for (n, connected) in [(1, 1), (2, 1), (3, 4), (4, 38), (5, 728)] {
            let all: Vec<_> = (0..n).flat_map(|b| (0..b).map(move |a| (a, b))).collect();
            let mut found = 0;
            for set in 0..1_usize << all.len() {
                let edges: Vec<_> = (0..all.len())
                    .filter(|i| set >> i & 1 == 1)
                    .map(|i| all[i])
                    .collect();
                let expected = reference(n, &edges);
                found += usize::from(expected == 1);
                check(n, &edges, expected);
            }
            // Poznat broj povezanih grafova sa n imenovanih čvorova.
            assert_eq!(found, connected, "n={n}");
        }
    }

    #[test]
    fn random_up_to_the_limit() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for round in 0..400 {
            let n = if round < 20 { 2_000 } else { 2 + below(60) };
            let most = (n * (n - 1) / 2).min(5_000);
            let mut edges: Vec<(usize, usize)> = Vec::new();
            let mut used = std::collections::HashSet::new();
            for _ in 0..below(most + 1) {
                let (a, b) = (below(n), below(n));
                if a != b && used.insert((a.min(b), a.max(b))) {
                    edges.push((a, b));
                }
            }
            check(n, &edges, reference(n, &edges));
        }
    }

    #[test]
    fn largest_shapes() {
        let n = 2_000;
        let chain: Vec<_> = (1..n).map(|v| (v - 1, v)).collect();
        check(n, &chain, 1);
        let back: Vec<_> = chain.iter().rev().copied().collect();
        check(n, &back, 1);
        let star: Vec<_> = (0..n - 1).map(|v| (n - 1, v)).collect();
        check(n, &star, 1);
        let pairs: Vec<_> = (0..n / 2).map(|v| (2 * v, 2 * v + 1)).collect();
        check(n, &pairs, 1_000);
        // Najviše veza, a sve među prvih 101 čvorova: ostali su sami.
        let dense: Vec<_> = (0..101).flat_map(|b| (0..b).map(move |a| (a, b))).collect();
        assert_eq!(dense.len(), 5_050);
        check(n, &dense[..5_000], 1_900);
    }
}
