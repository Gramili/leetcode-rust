//! LeetCode 429: N-ary Tree Level Order Traversal.
//! https://leetcode.com/problems/n-ary-tree-level-order-traversal/
//!
//! Vrati vrednosti stabla sa proizvoljnim brojem dece po nivoima, od
//! korena naniže, a svaki nivo sleva nadesno. Čvorova je od 0 do 10⁴, a
//! visina je najviše 1000. LeetCode ovaj zadatak nema u Rustu, pa je potpis
//! prevod njegovog (`NaryNode` iz `leetcode_types`).

pub mod current_and_next;
pub mod queue;
pub mod recursive;

use leetcode_types::Nary;

pub type Solver = fn(Nary) -> Vec<Vec<i32>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("queue", queue::level_order),
    ("recursive", recursive::level_order),
    ("current_and_next", current_and_next::level_order),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{NaryNode, nary_free, nary_from, nary_to_vec};
    use std::cell::RefCell;
    use std::rc::Rc;

    /// Rešenje daje očekivan rezultat i ne ostavlja trag u stablu.
    fn check_one(tree: &Nary, expected: &[Vec<i32>], name: &str, solve: Solver) {
        let before = nary_to_vec(tree);
        assert_eq!(solve(tree.clone()), expected, "{name}");
        assert_eq!(nary_to_vec(tree), before, "{name} je promenio stablo");
        let mut waiting = Vec::from_iter(tree.clone());
        while let Some(node) = waiting.pop() {
            // Jedan vlasnik je stablo, a drugi je `waiting`.
            assert_eq!(Rc::strong_count(&node), 2, "{name}: ostao je vlasnik");
            waiting.extend(node.borrow().children.iter().cloned());
        }
    }

    fn check(tree: &Nary, expected: &[Vec<i32>]) {
        for (name, solve) in SOLUTIONS {
            check_one(tree, expected, name, solve);
        }
    }

    /// Stablo iz niza roditelja, i njegovi nivoi izračunati samo iz tog
    /// niza. Čvor i ima vrednost i; roditelji su neopadajući, pa brojevi
    /// čvorova idu nivo po nivo sleva nadesno.
    fn build(parents: &[usize]) -> (Nary, Vec<Vec<i32>>) {
        assert!(parents.is_sorted());
        let n = parents.len() + 1;
        let nodes: Vec<_> = (0..n)
            .map(|i| Rc::new(RefCell::new(NaryNode::new(i as i32))))
            .collect();
        let mut depth = vec![0; n];
        let mut levels = vec![vec![0]];
        for (i, &up) in (1..).zip(parents) {
            nodes[up].borrow_mut().children.push(Rc::clone(&nodes[i]));
            depth[i] = depth[up] + 1;
            if depth[i] == levels.len() {
                levels.push(Vec::new());
            }
            levels[depth[i]].push(i as i32);
        }
        (nodes.into_iter().next(), levels)
    }

    #[test]
    fn leetcode_examples() {
        let parse = |text: &str| -> Vec<Option<i32>> {
            text.split(',').map(|part| part.parse().ok()).collect()
        };
        check(
            &nary_from(&parse("1,null,3,2,4,null,5,6")),
            &[vec![1], vec![3, 2, 4], vec![5, 6]],
        );
        let deep = "1,null,2,3,4,5,null,null,6,7,null,8,null,9,10,null,null,11,null,12,\
                    null,13,null,null,14";
        check(
            &nary_from(&parse(deep)),
            &[
                vec![1],
                vec![2, 3, 4, 5],
                vec![6, 7, 8, 9, 10],
                vec![11, 12, 13],
                vec![14],
            ],
        );
        check(&None, &[]);
        check(&nary_from(&[Some(7)]), &[vec![7]]);
    }

    /// Početni primer sa stranice: na nivou 2 su susedi 1 i 6, a između
    /// njihovih roditelja je čvor bez dece.
    #[test]
    fn cousins_and_gaps() {
        let text = "5,null,3,8,4,null,1,null,null,6,9,7,null,2";
        let values: Vec<_> = text.split(',').map(|part| part.parse().ok()).collect();
        check(
            &nary_from(&values),
            &[vec![5], vec![3, 8, 4], vec![1, 6, 9, 7], vec![2]],
        );
    }

    /// Najdublje, najšire i razgranato stablo iz ograničenja.
    #[test]
    fn largest_allowed() {
        let shapes: [Vec<usize>; 4] = [
            (0..999).collect(),
            vec![0; 9_999],
            (1..10_000).map(|i| (i - 1) / 3).collect(),
            // deset grana, svaka duga skoro 1000
            (1..9_991).map(|i: usize| i.saturating_sub(10)).collect(),
        ];
        for parents in shapes {
            let (tree, levels) = build(&parents);
            check(&tree, &levels);
        }
    }

    /// Dva rešenja ne zavise od dubine: 200 puta dublje od granice.
    #[test]
    fn far_deeper_than_allowed() {
        let (tree, levels) = build(&(0..200_000).collect::<Vec<_>>());
        for (name, solve) in SOLUTIONS {
            if name != "recursive" {
                check_one(&tree, &levels, name, solve);
            }
        }
        nary_free(tree);
    }

    #[test]
    fn random_trees() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for round in 0..4_000 {
            let n = if round < 10 { 5_000 } else { 1 + next(30) };
            // Neopadajući roditelji: svaki čvor posle prethodnog, a pre sebe.
            let mut up = 0;
            let skip = [1, 2, 4][round % 3];
            let parents: Vec<usize> = (1..n)
                .map(|i| {
                    up = (up + next(skip + 1)).min(i - 1);
                    up
                })
                .collect();
            let (tree, levels) = build(&parents);
            check(&tree, &levels);
        }
    }
}
