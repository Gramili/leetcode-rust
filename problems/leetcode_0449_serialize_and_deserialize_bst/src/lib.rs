//! LeetCode 449: Serialize and Deserialize BST.
//! https://leetcode.com/problems/serialize-and-deserialize-bst/
//!
//! Stablo pretrage treba zapisati kao tekst, i iz tog teksta ga ponovo
//! napraviti. Oblik teksta je slobodan, ali treba da bude što kraći.
//! Čvorova je od 0 do 10⁴, a vrednosti su od 0 do 10⁴ i sve su različite.
//!
//! Ovo je zadatak sa klasom: svako rešenje je struktura `Codec`, a
//! `SOLUTIONS` za svaku daje obe funkcije.

pub mod bounds;
pub mod empty_marks;
pub mod two_bytes;

use leetcode_types::Tree;

pub type Serialize = fn(Tree) -> String;
pub type Deserialize = fn(String) -> Tree;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se
/// modulom. Za svaki poziv se pravi nov `Codec`, kao na dva računara.
macro_rules! codec {
    ($module:ident) => {
        (
            stringify!($module),
            |root| $module::Codec::new().serialize(root),
            |data| $module::Codec::new().deserialize(data),
        )
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Serialize, Deserialize); 3] =
    [codec!(empty_marks), codec!(bounds), codec!(two_bytes)];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::rc::Rc;

    /// Krug: zapis pa čitanje daje isto stablo od novih čvorova, a ulaz
    /// ostaje kakav je bio. Poredi se zapis po nivoima, jer je `==` nad
    /// čvorovima rekurzivno.
    fn check(tree: &Tree) {
        let before = tree_to_vec(tree);
        for (name, serialize, deserialize) in SOLUTIONS {
            let data = serialize(tree.clone());
            assert_eq!(tree_to_vec(tree), before, "{name} je promenio stablo");
            let back = deserialize(data);
            assert_eq!(tree_to_vec(&back), before, "{name}");
            if let (Some(old), Some(new)) = (tree, &back) {
                assert!(!Rc::ptr_eq(old, new), "{name} nije napravio novo");
                assert_eq!(Rc::strong_count(old), 1, "{name}: ostao je vlasnik");
                assert_eq!(Rc::strong_count(new), 1, "{name}: ostao je vlasnik");
            }
        }
    }

    /// Stablo pretrage nad uređenim vrednostima; `pick` bira koren dela.
    fn grow(values: &[i32], pick: &mut impl FnMut(usize) -> usize) -> Tree {
        if values.is_empty() {
            return None;
        }
        let at = pick(values.len());
        let mut node = TreeNode::new(values[at]);
        node.left = grow(&values[..at], pick);
        node.right = grow(&values[at + 1..], pick);
        Some(Rc::new(RefCell::new(node)))
    }

    fn deep(work: fn()) {
        // Bez optimizacija rekurzija na lancu od 10.000 čvorova ne staje u
        // 2 MB, pa test dobija veći stack.
        let big = std::thread::Builder::new().stack_size(64 << 20);
        big.spawn(work).unwrap().join().unwrap();
    }

    #[test]
    fn leetcode_examples() {
        check(&tree_from(&[Some(2), Some(1), Some(3)]));
        check(&None);
    }

    /// Poruke sa stranice, znak po znak.
    #[test]
    fn exact_messages() {
        let s = Some;
        let tree = || {
            tree_from(&[
                s(300),
                s(120),
                s(400),
                s(50),
                s(200),
                None,
                None,
                None,
                s(90),
            ])
        };
        let messages = SOLUTIONS.map(|(_, serialize, _)| serialize(tree()));
        assert_eq!(messages[0], "300,120,50,#,90,#,#,200,#,#,400,#,#,");
        assert_eq!(messages[1], "300,120,50,90,200,400,");
        assert_eq!(
            messages[2].as_bytes(),
            [2, 44, 0, 120, 0, 50, 0, 90, 1, 72, 3, 16]
        );
        let empty = SOLUTIONS.map(|(_, serialize, _)| serialize(None));
        assert_eq!(empty, ["#,", "", ""]);
    }

    /// Svaki oblik do 8 čvorova: različita stabla daju različite poruke.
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
        for n in 0..=8 {
            let all = shapes(0, n);
            let mut seen = vec![std::collections::HashSet::new(); 3];
            for order in &all {
                // Prvi broj svakog dela je njegov koren.
                let mut order = order.iter();
                let mut from = vec![(0, n)];
                let mut picks = Vec::new();
                while let Some((low, high)) = from.pop() {
                    if low < high {
                        let top = *order.next().unwrap();
                        picks.push((top - low) as usize);
                        from.extend([(top + 1, high), (low, top)]);
                    }
                }
                let mut picks = picks.into_iter();
                let values: Vec<i32> = (0..n).collect();
                let tree = grow(&values, &mut |_| picks.next().unwrap());
                check(&tree);
                for (set, (_, serialize, _)) in seen.iter_mut().zip(SOLUTIONS) {
                    set.insert(serialize(tree.clone()));
                }
            }
            assert!(seen.iter().all(|set| set.len() == all.len()));
        }
    }

    /// Obično stablo bez poretka: preorder ne razlikuje levo od desnog.
    #[test]
    fn order_is_required() {
        let left = || tree_from(&[Some(1), Some(2)]);
        let right = || tree_from(&[Some(1), None, Some(2)]);
        assert_ne!(
            empty_marks::Codec.serialize(left()),
            empty_marks::Codec.serialize(right())
        );
        assert_eq!(
            bounds::Codec.serialize(left()),
            bounds::Codec.serialize(right())
        );
        assert_eq!(
            two_bytes::Codec.serialize(left()),
            two_bytes::Codec.serialize(right())
        );
    }

    /// Svaka dozvoljena vrednost, i kao koren, i kao levo i kao desno dete.
    #[test]
    fn every_value() {
        check(&tree_from(&[Some(0)]));
        check(&tree_from(&[Some(10_000), Some(0)]));
        for val in 1..10_000 {
            check(&tree_from(&[Some(val), Some(val - 1), Some(val + 1)]));
        }
    }

    /// Najdublja stabla koja zadatak dozvoljava, i jedno uravnoteženo.
    #[test]
    fn largest_allowed() {
        deep(|| {
            let values: Vec<i32> = (1..=10_000).collect();
            check(&grow(&values, &mut |n| n - 1));
            check(&grow(&values, &mut |_| 0));
            let mut turn = false;
            check(&grow(&values, &mut |n| {
                turn = !turn;
                if turn { 0 } else { n - 1 }
            }));
            check(&grow(&values, &mut |n| n / 2));
        });
    }

    /// Dužine koje se pominju na stranici: 10.000 čvorova, vrednosti
    /// od 1 do 10.000. Oblik na dužinu ne utiče.
    #[test]
    fn message_sizes() {
        let values: Vec<i32> = (1..=10_000).collect();
        let tree = grow(&values, &mut |n| n / 2);
        let bytes = SOLUTIONS.map(|(_, serialize, _)| serialize(tree.clone()).len());
        assert_eq!(bytes, [68_896, 48_894, 20_000]);
        // Najmanje vrednosti: cifra i zarez su isto dva bajta.
        let tree = grow(&(0..10).collect::<Vec<_>>(), &mut |n| n / 2);
        let bytes = SOLUTIONS.map(|(_, serialize, _)| serialize(tree.clone()).len());
        assert_eq!(bytes, [42, 20, 20]);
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
            let span = [10, 200, 10_001][round % 3];
            let mut values: Vec<i32> = (0..next(30)).map(|_| next(span) as i32).collect();
            values.sort_unstable();
            values.dedup();
            check(&grow(&values, &mut next));
        }
    }
}
