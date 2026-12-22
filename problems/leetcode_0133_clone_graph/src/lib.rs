//! LeetCode 133: Clone Graph.
//! https://leetcode.com/problems/clone-graph/
//!
//! Napravi duboku kopiju povezanog neusmerenog grafa: nove čvorove sa istim
//! vrednostima i istim granama. LeetCode ovaj zadatak nema u Rustu, pa je
//! potpis prevod njegovog (`GraphNode` iz `leetcode_types`).

pub mod bfs_map;
pub mod dfs_map;
pub mod two_passes;

use leetcode_types::Graph;

pub type Solver = fn(Graph) -> Graph;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("dfs_map", dfs_map::clone_graph),
    ("bfs_map", bfs_map::clone_graph),
    ("two_passes", two_passes::clone_graph),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{graph_free, graph_from, graph_to_adjacency, graphs_disjoint};

    fn check(adjacency: &[Vec<i32>]) {
        for (name, solve) in SOLUTIONS {
            let original = graph_from(adjacency);
            let copy = solve(original.clone());
            // Iste grane, istim redom, i u kopiji i u originalu.
            assert_eq!(graph_to_adjacency(&copy), adjacency, "{name}");
            assert_eq!(graph_to_adjacency(&original), adjacency, "{name}");
            // Nijedan čvor kopije nije čvor originala.
            assert!(graphs_disjoint(&original, &copy), "{name}: deli čvorove");
            assert_eq!(copy.is_some(), original.is_some(), "{name}");
            graph_free(&original);
            graph_free(&copy);
        }
    }

    /// Nasumičan povezan graf: prvo stablo, pa još `extra` grana.
    fn random_graph(
        n: usize,
        extra: usize,
        next: &mut impl FnMut(usize) -> usize,
    ) -> Vec<Vec<i32>> {
        let mut rows = vec![Vec::new(); n];
        let add = |rows: &mut Vec<Vec<i32>>, a: usize, b: usize| {
            if a != b && !rows[a].contains(&(b as i32 + 1)) {
                rows[a].push(b as i32 + 1);
                rows[b].push(a as i32 + 1);
            }
        };
        for b in 1..n {
            let a = next(b);
            add(&mut rows, a, b);
        }
        for _ in 0..extra {
            let (a, b) = (next(n), next(n));
            add(&mut rows, a, b);
        }
        rows
    }

    #[test]
    fn leetcode_examples() {
        check(&[vec![2, 4], vec![1, 3], vec![2, 4], vec![1, 3]]);
        check(&[vec![]]);
        check(&[]);
    }

    #[test]
    fn small_shapes() {
        check(&[vec![2], vec![1]]);
        // Trougao: najkraći krug.
        check(&[vec![2, 3], vec![1, 3], vec![1, 2]]);
        // Zvezda, put i susedi u obrnutom redu.
        check(&[vec![2, 3, 4], vec![1], vec![1], vec![1]]);
        check(&[vec![2], vec![3, 1], vec![4, 2], vec![3]]);
        check(&[vec![4, 3, 2], vec![4, 1], vec![1], vec![2, 1]]);
    }

    /// Najveći dozvoljen graf: 100 čvorova, svaki sa svakim.
    #[test]
    fn complete_graph() {
        let rows: Vec<Vec<i32>> = (1..=100)
            .map(|a| (1..=100).filter(|&b| b != a).collect())
            .collect();
        check(&rows);
        // Dugačak put: rekurzija ide 100 poziva duboko.
        let path: Vec<Vec<i32>> = (1..=100)
            .map(|a: i32| {
                [a - 1, a + 1]
                    .into_iter()
                    .filter(|b| (1..=100).contains(b))
                    .collect()
            })
            .collect();
        check(&path);
    }

    #[test]
    fn random_graphs() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for _ in 0..1_500 {
            let n = 1 + next(30);
            let extra = next(2 * n);
            let rows = random_graph(n, extra, &mut next);
            check(&rows);
        }
    }

    /// Posle `graph_free` ne ostaje nijedan čvor ni od originala ni od
    /// kopije: rešenje ne sme da zadrži jaku vezu negde sa strane.
    #[test]
    fn nothing_left_behind() {
        let rows = [vec![2, 3], vec![1, 3], vec![1, 2]];
        for (name, solve) in SOLUTIONS {
            let original = graph_from(&rows);
            let copy = solve(original.clone());
            let weak = [&original, &copy].map(|g| std::rc::Rc::downgrade(g.as_ref().unwrap()));
            graph_free(&original);
            graph_free(&copy);
            drop((original, copy));
            assert!(weak.iter().all(|w| w.upgrade().is_none()), "{name}");
        }
    }
}
