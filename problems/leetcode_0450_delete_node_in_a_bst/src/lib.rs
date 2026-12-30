//! LeetCode 450: Delete Node in a BST.
//! https://leetcode.com/problems/delete-node-in-a-bst/
//!
//! Iz stabla pretrage treba izbaciti čvor sa vrednošću `key` i vratiti koren
//! stabla koje ostane. Ako ključa nema, stablo ostaje kakvo je bilo.
//! Čvorova je od 0 do 10⁴, vrednosti i ključ su od -10⁵ do 10⁵, a vrednosti
//! su različite. Ispravnih oblika ima više; važno je da ostane stablo
//! pretrage nad preostalim vrednostima.

pub mod copy_value;
pub mod hang_left;
pub mod relink;

use leetcode_types::Tree;

pub type Solver = fn(Tree, i32) -> Tree;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("copy_value", copy_value::delete_node),
    ("hang_left", hang_left::delete_node),
    ("relink", relink::delete_node),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::rc::Rc;

    /// Adrese čvorova i vrednosti, redom levo, čvor, desno. Bez rekurzije.
    fn in_order(tree: &Tree) -> Vec<(*const RefCell<TreeNode>, i32)> {
        let (mut out, mut stack, mut at) = (Vec::new(), Vec::new(), tree.clone());
        loop {
            while let Some(node) = at {
                at = node.borrow().left.clone();
                stack.push(node);
            }
            let Some(node) = stack.pop() else { return out };
            out.push((Rc::as_ptr(&node), node.borrow().val));
            at = node.borrow().right.clone();
        }
    }

    fn values(tree: &Tree) -> Vec<i32> {
        in_order(tree).into_iter().map(|(_, val)| val).collect()
    }

    fn height(tree: &Tree) -> usize {
        let (mut best, mut stack) = (0, vec![(tree.clone(), 0)]);
        while let Some((spot, depth)) = stack.pop() {
            best = best.max(depth);
            if let Some(node) = spot {
                let node = node.borrow();
                stack.push((node.left.clone(), depth + 1));
                stack.push((node.right.clone(), depth + 1));
            }
        }
        best
    }

    /// Ispravnih stabala ima više, pa se proverava smisao, a ne oblik:
    /// uređen obilazak daje iste vrednosti bez ključa, strogo rastući. To
    /// je ujedno i dokaz da je ostalo stablo pretrage. Uz to nijedan čvor
    /// nije ostao u vezi sa izbačenim.
    fn check(build: impl Fn() -> Tree, key: i32) {
        for (name, solve) in SOLUTIONS {
            let tree = build();
            let before = in_order(&tree);
            let shape = tree_to_vec(&tree);
            let after = solve(tree, key);
            let got = in_order(&after);
            let mut expected: Vec<i32> = before.iter().map(|x| x.1).collect();
            expected.retain(|&val| val != key);
            assert_eq!(values(&after), expected, "{name}, ključ {key}");
            assert!(got.is_sorted_by(|a, b| a.1 < b.1), "{name}, ključ {key}");
            if got.len() == before.len() {
                assert_eq!(tree_to_vec(&after), shape, "{name}: ključa nema");
            }
            if let Some(root) = &after {
                assert_eq!(Rc::strong_count(root), 1, "{name}: ostao je vlasnik");
            }
            // Dva rešenja ne menjaju vrednosti: svaki preostali čvor je na
            // istoj adresi sa istom vrednošću kao pre.
            if name != "copy_value" {
                assert!(got.iter().all(|x| before.contains(x)), "{name}, {key}");
            }
        }
    }

    fn check_all_keys(values: &[Option<i32>]) {
        let tree = || tree_from(values);
        for key in -1..=100 {
            check(tree, key);
        }
    }

    fn insert(root: &mut Tree, val: i32) {
        let new = Some(Rc::new(RefCell::new(TreeNode::new(val))));
        let Some(mut at) = root.clone() else {
            *root = new;
            return;
        };
        loop {
            let mut node = at.borrow_mut();
            let side = if val < node.val {
                &mut node.left
            } else {
                &mut node.right
            };
            let Some(lower) = side.clone() else {
                *side = new;
                return;
            };
            drop(node);
            at = lower;
        }
    }

    fn random() -> impl FnMut(usize) -> usize {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        }
    }

    fn shuffled(n: usize, next: &mut impl FnMut(usize) -> usize) -> Vec<i32> {
        let mut order: Vec<i32> = (0..n as i32).collect();
        for i in (1..n).rev() {
            order.swap(i, next(i + 1));
        }
        order
    }

    #[test]
    fn leetcode_examples() {
        let s = Some;
        let tree = [s(5), s(3), s(6), s(2), s(4), None, s(7)];
        for key in [3, 0] {
            check(|| tree_from(&tree), key);
        }
        check(|| None, 0);
        // Oba oblika koja sajt prihvata za prvi primer se ovde i javljaju.
        let shape = |i: usize| tree_to_vec(&SOLUTIONS[i].1(tree_from(&tree), 3));
        let lifted = [s(5), s(4), s(6), s(2), None, None, s(7)];
        assert!((0..3).all(|i| shape(i) == lifted));
    }

    /// Stabla sa stranice, sa oblikom posle brisanja.
    #[test]
    fn shapes_from_the_page() {
        let s = Some;
        let tree = [
            s(50),
            s(30),
            s(70),
            s(20),
            s(40),
            s(60),
            s(90),
            s(10),
            None,
            None,
            None,
            None,
            s(65),
        ];
        let after = |i: usize| tree_to_vec(&SOLUTIONS[i].1(tree_from(&tree), 50));
        let next_on_top = [s(60), s(30), s(70), s(20), s(40), s(65), s(90), s(10)];
        assert_eq!(after(0), next_on_top);
        assert_eq!(after(2), next_on_top);
        let hung = [
            s(70),
            s(60),
            s(90),
            s(30),
            s(65),
            None,
            None,
            s(20),
            s(40),
            None,
            None,
            s(10),
        ];
        assert_eq!(after(1), hung);
    }

    /// List, jedno dete, dva deteta, koren, i ključ koga nema.
    #[test]
    fn every_kind_of_node() {
        let s = Some;
        check_all_keys(&[s(1)]);
        check_all_keys(&[s(2), s(1)]);
        check_all_keys(&[s(1), None, s(2)]);
        check_all_keys(&[s(2), s(1), s(3)]);
        // Sledbenik je odmah desno dete, i ima svoje desno.
        check_all_keys(&[s(20), s(10), s(30), None, None, None, s(40)]);
        // Sledbenik je dva nivoa niže, i ima svoje desno.
        check_all_keys(&[
            s(20),
            s(10),
            s(60),
            None,
            None,
            s(40),
            s(70),
            s(30),
            s(50),
            None,
            None,
            None,
            s(35),
        ]);
    }

    /// Svi oblici do 7 čvorova, i za svaki svi ključevi.
    #[test]
    fn every_small_tree() {
        fn shapes(from: i32, to: i32) -> Vec<Vec<i32>> {
            if from == to {
                return vec![Vec::new()];
            }
            let mut out = Vec::new();
            for top in from..to {
                for left in shapes(from, top) {
                    for right in shapes(top + 1, to) {
                        out.push([&[top], &left[..], &right[..]].concat());
                    }
                }
            }
            out
        }
        for n in 0..=7 {
            for order in shapes(0, n) {
                let build = || {
                    let mut tree = None;
                    order.iter().for_each(|&val| insert(&mut tree, val));
                    tree
                };
                (-1..=n).for_each(|key| check(build, key));
            }
        }
    }

    #[test]
    fn edges_of_the_range() {
        let s = Some;
        let tree = [s(0), s(-100_000), s(100_000)];
        for key in [-100_000, 0, 100_000, 99_999, -1] {
            check(|| tree_from(&tree), key);
        }
    }

    /// Lanci od 10.000 čvorova. Bez optimizacija rekurzija traži više od
    /// 2 MB, pa test dobija veći stack.
    #[test]
    fn longest_chains() {
        let work = || {
            for leftward in [true, false] {
                let build = || {
                    (0..10_000).fold(None, |child, i| {
                        let mut node = TreeNode::new(if leftward { i } else { -i });
                        if leftward {
                            node.left = child;
                        } else {
                            node.right = child;
                        }
                        Some(Rc::new(RefCell::new(node)))
                    })
                };
                let sign = if leftward { 1 } else { -1 };
                for key in [0, 1, 5_000, 9_999, 10_000] {
                    for (name, solve) in SOLUTIONS {
                        let got = values(&solve(build(), sign * key));
                        let mut want: Vec<i32> = (0..10_000).map(|i| sign * i).collect();
                        want.sort_unstable();
                        want.retain(|&val| val != sign * key);
                        assert_eq!(got, want, "{name}");
                    }
                }
            }
        };
        let big = std::thread::Builder::new().stack_size(64 << 20);
        big.spawn(work).unwrap().join().unwrap();
    }

    /// Mnogo izmena zaredom, upoređeno sa `BTreeSet`.
    #[test]
    fn against_btree_set() {
        for (name, solve) in SOLUTIONS {
            let mut next = random();
            for span in [8, 60, 2_000] {
                let mut tree = None;
                let mut model = std::collections::BTreeSet::new();
                for _ in 0..3_000 {
                    let val = next(span) as i32;
                    if next(2) == 0 {
                        if model.insert(val) {
                            insert(&mut tree, val);
                        }
                    } else {
                        tree = solve(tree, val);
                        model.remove(&val);
                    }
                    if span < 100 {
                        assert!(values(&tree).iter().eq(&model), "{name}");
                    }
                }
                assert!(values(&tree).iter().eq(&model), "{name}");
            }
        }
    }

    /// Visine koje se pominju na stranici: stablo nastaje dodavanjem 10.000
    /// vrednosti nasumičnim redom, pa se pola izbriše.
    #[test]
    fn heights_after_deletions() {
        let run = || {
            let mut next = random();
            let mut rows = Vec::new();
            for from_root in [false, true] {
                for _ in 0..5 {
                    let order = shuffled(10_000, &mut next);
                    let keys = shuffled(10_000, &mut next);
                    let mut row = vec![0; 4];
                    for (i, (_, solve)) in SOLUTIONS.iter().enumerate() {
                        let mut tree = None;
                        order.iter().for_each(|&val| insert(&mut tree, val));
                        row[0] = height(&tree);
                        for &key in &keys[..5_000] {
                            let top = tree.as_ref().unwrap().borrow().val;
                            tree = solve(tree, if from_root { top } else { key });
                        }
                        row[i + 1] = height(&tree);
                    }
                    println!("koren: {from_root}, pre i posle: {row:?}");
                    rows.push((from_root, row));
                }
            }
            for (from_root, row) in rows {
                // Prepis i prevezivanje daju isti oblik.
                assert_eq!(row[1], row[3]);
                // Kačenje levog: nasumično brisanje kvari više od korena.
                assert!(row[2] * 10 > row[1] * if from_root { 13 } else { 30 });
            }
        };
        let big = std::thread::Builder::new().stack_size(64 << 20);
        big.spawn(run).unwrap().join().unwrap();
    }

    /// Stalna veličina od 1.000, a 10.000 puta se jedna nasumična vrednost
    /// izbriše i doda nova. Visine sa stranice.
    #[test]
    fn heights_after_replacements() {
        let run = || {
            let mut heights = Vec::new();
            for (_, solve) in SOLUTIONS {
                let mut next = random();
                let mut tree = None;
                let mut inside = std::collections::BTreeSet::new();
                let mut vals = Vec::new();
                let mut fresh = |next: &mut dyn FnMut(usize) -> usize| {
                    loop {
                        let val = next(1 << 30) as i32;
                        if inside.insert(val) {
                            return val;
                        }
                    }
                };
                for _ in 0..1_000 {
                    vals.push(fresh(&mut next));
                    insert(&mut tree, vals[vals.len() - 1]);
                }
                let before = height(&tree);
                for _ in 0..10_000 {
                    let i = next(1_000);
                    tree = solve(tree, vals[i]);
                    vals[i] = fresh(&mut next);
                    insert(&mut tree, vals[i]);
                }
                heights.push((before, height(&tree)));
            }
            println!("zamene, pre i posle: {heights:?}");
            assert_eq!(heights[0], heights[2]);
            assert!(heights[1].1 > 10 * heights[2].1);
        };
        let big = std::thread::Builder::new().stack_size(64 << 20);
        big.spawn(run).unwrap().join().unwrap();
    }
}
