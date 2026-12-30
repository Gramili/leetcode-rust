//! LeetCode 431: Encode N-ary Tree to Binary Tree.
//! https://leetcode.com/problems/encode-n-ary-tree-to-binary-tree/
//!
//! Napiši `encode`, koja od stabla sa proizvoljnim brojem dece pravi binarno
//! stablo, i `decode`, koja iz njega vraća isto početno stablo. Oblik
//! binarnog stabla nije propisan. Čvorova je od 0 do 10⁴, vrednosti su od 0
//! do 10⁴, a visina je najviše 1000.
//!
//! LeetCode ovaj zadatak nema u Rustu, pa je potpis prevod njegovog
//! (`NaryNode` iz `leetcode_types`). Svako rešenje je struktura `Codec`, a
//! `SOLUTIONS` za svaku daje obe funkcije.

pub mod balanced;
pub mod from_the_end;
pub mod levels;
pub mod recursive;

use leetcode_types::{Nary, Tree};

pub type Encode = fn(Nary) -> Tree;
pub type Decode = fn(Tree) -> Nary;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se
/// modulom. Za svaki poziv se pravi nov `Codec`, kao na dva računara.
macro_rules! codec {
    ($module:ident) => {
        (
            stringify!($module),
            |root| $module::Codec::new().encode(root),
            |root| $module::Codec::new().decode(root),
        )
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Encode, Decode); 4] = [
    codec!(recursive),
    codec!(levels),
    codec!(from_the_end),
    codec!(balanced),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{NaryNode, TreeNode, nary_free, nary_from, nary_to_vec};
    use leetcode_types::{tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::collections::HashSet;
    use std::rc::Rc;

    /// Raskida veze bez rekurzije: lanac braće bi inače prepunio stack.
    fn tree_free(root: Tree) {
        let mut waiting = Vec::from_iter(root);
        while let Some(node) = waiting.pop() {
            let mut node = node.borrow_mut();
            waiting.extend(node.left.take());
            waiting.extend(node.right.take());
        }
    }

    /// Broj čvorova i broj nivoa, bez rekurzije.
    fn size_and_height(root: &Tree) -> (usize, usize) {
        let (mut size, mut height) = (0, 0);
        let mut waiting = Vec::from_iter(root.clone().map(|root| (root, 1)));
        while let Some((node, level)) = waiting.pop() {
            (size, height) = (size + 1, height.max(level));
            let node = node.borrow();
            let children = [&node.left, &node.right].into_iter().flatten();
            waiting.extend(children.map(|child| (Rc::clone(child), level + 1)));
        }
        (size, height)
    }

    /// Krug kroz jedno rešenje: vraćeno stablo je isto, čvorovi su novi,
    /// ulazi su ostali kakvi su bili i niko ne drži višak veza.
    fn round_trip(tree: &Nary, name: &str, encode: Encode, decode: Decode) {
        let before = nary_to_vec(tree);
        let binary = encode(tree.clone());
        assert_eq!(nary_to_vec(tree), before, "{name} je promenio ulaz");
        let shape = tree_to_vec(&binary);
        let back = decode(binary.clone());
        assert_eq!(tree_to_vec(&binary), shape, "{name} je promenio binarno");
        assert_eq!(nary_to_vec(&back), before, "{name}");
        if let (Some(old), Some(new)) = (tree, &back) {
            assert!(!Rc::ptr_eq(old, new), "{name} nije napravio novo");
        }
        for root in [tree, &back] {
            let mut waiting = Vec::from_iter(root.clone());
            while let Some(node) = waiting.pop() {
                // Jedan vlasnik je stablo, a drugi je `waiting`.
                assert_eq!(Rc::strong_count(&node), 2, "{name}: ostao je vlasnik");
                waiting.extend(node.borrow().children.iter().cloned());
            }
        }
        let mut waiting = Vec::from_iter(binary.clone());
        while let Some(node) = waiting.pop() {
            assert_eq!(Rc::strong_count(&node), 2, "{name}: ostao je vlasnik");
            let node = node.borrow();
            waiting.extend(node.left.clone());
            waiting.extend(node.right.clone());
        }
        tree_free(binary);
        nary_free(back);
    }

    /// Krug, i još: prva tri rešenja daju isto binarno stablo.
    fn check(tree: &Nary) {
        for (name, encode, decode) in SOLUTIONS {
            round_trip(tree, name, encode, decode);
        }
        let [first, second, third, _] = SOLUTIONS.map(|(_, encode, _)| encode(tree.clone()));
        assert_eq!(tree_to_vec(&first), tree_to_vec(&second));
        assert_eq!(tree_to_vec(&first), tree_to_vec(&third));
        for binary in [first, second, third] {
            tree_free(binary);
        }
    }

    /// Čvor 0 je koren, a `parent(i)` kaže pod koga ide čvor i.
    fn build(n: usize, val: impl Fn(usize) -> i32, mut parent: impl FnMut(usize) -> usize) -> Nary {
        let nodes: Vec<_> = (0..n)
            .map(|i| Rc::new(RefCell::new(NaryNode::new(val(i)))))
            .collect();
        for i in 1..n {
            let up = &nodes[parent(i)];
            up.borrow_mut().children.push(Rc::clone(&nodes[i]));
        }
        nodes.into_iter().next()
    }

    const X: Option<i32> = None;

    /// Početni primer sa stranice.
    fn sample() -> Nary {
        let s = Some;
        nary_from(&[s(1), X, s(3), s(2), s(4), s(8), X, s(5), s(6), X, X, s(7)])
    }

    #[test]
    fn leetcode_examples() {
        let s = Some;
        check(&nary_from(&[s(1), X, s(3), s(2), s(4), X, s(5), s(6)]));
        let deep = "1,null,2,3,4,5,null,null,6,7,null,8,null,9,10,null,null,11,null,12,\
                    null,13,null,null,14";
        let deep: Vec<_> = deep.split(',').map(|part| part.parse().ok()).collect();
        check(&nary_from(&deep));
        check(&None);
        for (name, encode, decode) in SOLUTIONS {
            assert!(encode(None).is_none(), "{name}");
            assert!(decode(None).is_none(), "{name}");
        }
    }

    /// Binarna stabla sa stranice.
    #[test]
    fn exact_shapes() {
        let s = Some;
        let [chain, _, _, balanced] = SOLUTIONS.map(|(_, encode, _)| encode(sample()));
        let pairs = [
            s(1),
            s(3),
            X,
            s(5),
            s(2),
            X,
            s(6),
            X,
            s(4),
            X,
            X,
            s(7),
            s(8),
        ];
        assert_eq!(tree_to_vec(&chain), pairs);
        assert_eq!(size_and_height(&chain), (8, 5));
        // 1 -> 0; 0 -> 0 i 0; levo 3 i 2, desno 4 i 8; 3 -> 0 -> 5 i 6; 4 -> 7
        assert_eq!(size_and_height(&balanced), (12, 6));
    }

    /// Svako binarno stablo čiji koren nema desnu vezu je slika tačno
    /// jednog početnog stabla. Za n čvorova ih je Katalanov broj n - 1.
    #[test]
    fn every_binary_tree_is_used_once() {
        /// Sva binarna stabla sa čvorovima od `from` do `to`, bez `to`.
        fn all(from: i32, to: i32) -> Vec<Tree> {
            if from == to {
                return vec![None];
            }
            let mut out = Vec::new();
            for split in from + 1..=to {
                for left in all(from + 1, split) {
                    for right in all(split, to) {
                        let mut node = TreeNode::new(from);
                        (node.left, node.right) = (left.clone(), right);
                        out.push(Some(Rc::new(RefCell::new(node))));
                    }
                }
            }
            out
        }

        for (n, catalan) in [(1, 1), (2, 1), (3, 2), (4, 5), (5, 14), (6, 42), (7, 132)] {
            let mut seen = HashSet::new();
            for below in all(1, n) {
                let mut root = TreeNode::new(0);
                root.left = below;
                let root = Some(Rc::new(RefCell::new(root)));
                let trees = SOLUTIONS[..3]
                    .iter()
                    .map(|(name, encode, decode)| {
                        let nary = decode(root.clone());
                        let again = encode(nary.clone());
                        assert_eq!(tree_to_vec(&again), tree_to_vec(&root), "{name}");
                        nary_to_vec(&nary)
                    })
                    .collect::<HashSet<_>>();
                assert_eq!(trees.len(), 1);
                assert!(seen.is_disjoint(&trees), "dva binarna daju isto");
                seen.extend(trees);
            }
            assert_eq!(seen.len(), catalan);
        }
    }

    /// Pomoćnih čvorova je za svakog roditelja jedan manje nego dece, a
    /// pomoćni može da ima istu vrednost kao pravi.
    #[test]
    fn helper_nodes() {
        let star = build(10_000, |_| 0, |_| 0);
        let balanced = balanced::Codec::new().encode(star.clone());
        assert_eq!(size_and_height(&balanced), (19_998, 16));
        let chain = recursive::Codec::new().encode(star);
        assert_eq!(size_and_height(&chain), (10_000, 10_000));
        tree_free(chain);
    }

    /// Najdublje, najšire, i jedno razgranato stablo iz ograničenja.
    #[test]
    fn largest_allowed() {
        check(&build(10_000, |i| i as i32, |i| (i - 1) / 3));
        check(&build(1_000, |_| 10_000, |i| i - 1));
        check(&build(10_000, |_| 10_000, |_| 0));
        // deset grana, svaka duga skoro 1000
        check(&build(9_991, |i| i as i32, |i| i.saturating_sub(10)));
    }

    /// Dva rešenja ne zavise od dubine: 300 puta dublje od granice.
    #[test]
    fn far_deeper_than_allowed() {
        let tree = build(300_000, |i| i as i32, |i| i - 1);
        for (name, encode, decode) in &SOLUTIONS[1..3] {
            round_trip(&tree, name, *encode, *decode);
        }
        nary_free(tree);
    }

    /// Širina ne smeta nijednom: rekurzija ne ide od brata do brata.
    #[test]
    fn far_wider_than_allowed() {
        check(&build(300_000, |i| i as i32, |_| 0));
    }

    /// Vrednost se samo prenosi, pa može da bude bilo koja.
    #[test]
    fn any_value() {
        let values = [i32::MIN, -1, 0, i32::MAX, 0];
        check(&build(5, |i| values[i], |i| i / 2));
        check(&tree_with_equal_values());
    }

    fn tree_with_equal_values() -> Nary {
        build(6, |_| 7, |i| i / 3)
    }

    /// Koren sa desnom vezom nije slika nijednog stabla; ostatak se gubi.
    #[test]
    fn root_with_a_right_link() {
        let binary = tree_from(&[Some(1), Some(2), Some(3)]);
        for (name, _, decode) in &SOLUTIONS[..2] {
            assert_eq!(nary_to_vec(&decode(binary.clone())).len(), 3, "{name}");
        }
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
            let n = next(30);
            let span = [1, 2, 10, 10_001][round % 4];
            let values: Vec<_> = (0..n).map(|_| next(span) as i32).collect();
            // Malo „unazad“ daje duboka, a mnogo široka stabla.
            let back = [1, 3, 30][round % 3];
            check(&build(n, |i| values[i], |i| i - 1 - next(back.min(i))));
        }
    }
}
