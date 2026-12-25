//! LeetCode 297: Serialize and Deserialize Binary Tree.
//! https://leetcode.com/problems/serialize-and-deserialize-binary-tree/
//!
//! Napiši `serialize`, koja od binarnog stabla pravi jedan tekst, i
//! `deserialize`, koja iz tog teksta vraća isto stablo. Oblik teksta nije
//! propisan. Čvorova je od 0 do 10⁴, a vrednosti su od -1000 do 1000 i
//! smeju da se ponavljaju.
//!
//! Ovo je zadatak sa klasom: svako rešenje je struktura `Codec`, a
//! `SOLUTIONS` za svaku daje obe funkcije.

pub mod levels;
pub mod one_char;
pub mod preorder;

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
    [codec!(preorder), codec!(levels), codec!(one_char)];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{TreeNode, tree_from, tree_to_vec};
    use std::cell::RefCell;
    use std::rc::Rc;

    /// Vraćeno stablo je isto, čvorovi su novi, a ulaz je ostao kakav je bio.
    /// Poredi se zapis po nivoima, jer je `==` nad čvorovima rekurzivno.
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
            dismantle(back);
        }
    }

    /// Oslobađanje bez rekurzije, zbog lanaca.
    fn dismantle(tree: Tree) {
        let mut waiting = vec![tree];
        while let Some(spot) = waiting.pop() {
            if let Some(node) = spot {
                let mut node = node.borrow_mut();
                waiting.extend([node.left.take(), node.right.take()]);
            }
        }
    }

    fn chain(n: usize, left: impl Fn(usize) -> bool) -> Tree {
        (0..n).fold(None, |child, i| {
            let mut node = TreeNode::new((i % 2001) as i32 - 1000);
            if left(i) {
                node.left = child;
            } else {
                node.right = child;
            }
            Some(Rc::new(RefCell::new(node)))
        })
    }

    #[test]
    fn leetcode_examples() {
        let s = Some;
        check(&tree_from(&[s(1), s(2), s(3), None, None, s(4), s(5)]));
        check(&None);
    }

    /// Poruke sa stranice, znak po znak.
    #[test]
    fn exact_messages() {
        let s = Some;
        let tree = || tree_from(&[s(5), s(3), s(-2), None, s(3), s(7)]);
        let messages = SOLUTIONS.map(|(_, serialize, _)| serialize(tree()));
        assert_eq!(messages[0], "5,3,#,3,#,#,-2,7,#,#,#,");
        assert_eq!(messages[1], "5,3,-2,#,3,7,#,#,#,#,#,");
        let codes: Vec<u32> = messages[2].chars().map(u32::from).collect();
        assert_eq!(codes, [4023, 4013, 4012, 3994, 4028]);
        let empty = SOLUTIONS.map(|(_, serialize, _)| serialize(None));
        assert_eq!(empty, ["#,", "#,", ""]);
    }

    /// Isti preorder, isti skup vrednosti, a različita stabla.
    #[test]
    fn shape_is_kept() {
        check(&tree_from(&[Some(1), Some(1)]));
        check(&tree_from(&[Some(1), None, Some(1)]));
        for (name, serialize, _) in SOLUTIONS {
            let left = serialize(tree_from(&[Some(1), Some(1)]));
            let right = serialize(tree_from(&[Some(1), None, Some(1)]));
            assert_ne!(left, right, "{name}");
        }
    }

    #[test]
    fn every_value() {
        for val in -1000..=1000 {
            check(&tree_from(&[Some(val), Some(-val), Some(val)]));
        }
    }

    /// Najdublja stabla koja zadatak dozvoljava, i jedno puno. Bez
    /// optimizacija rekurzija traži preko 2 MB, pa test dobija veći stack.
    #[test]
    fn largest_allowed() {
        let work = || {
            let shapes: [fn(usize) -> bool; 3] = [|_| true, |_| false, |i| i % 2 == 0];
            for left in shapes {
                let tree = chain(10_000, left);
                check(&tree);
                dismantle(tree);
            }
            let full: Vec<_> = (0..10_000).map(|i| Some(i % 2001 - 1000)).collect();
            check(&tree_from(&full));
        };
        let big = std::thread::Builder::new().stack_size(16 << 20);
        big.spawn(work).unwrap().join().unwrap();
    }

    /// Dva rešenja ne zavise od dubine: 30 puta dublje od granice.
    #[test]
    fn far_deeper_than_allowed() {
        let tree = chain(300_000, |i| i % 3 == 0);
        let before = tree_to_vec(&tree);
        for (name, serialize, deserialize) in SOLUTIONS {
            if name != "preorder" {
                let back = deserialize(serialize(tree.clone()));
                assert_eq!(tree_to_vec(&back), before, "{name}");
                dismantle(back);
            }
        }
        dismantle(tree);
    }

    /// Dužine poruka koje se pominju na stranici: 10⁴ čvorova, vrednosti
    /// ravnomerno od -1000 do 1000.
    #[test]
    fn message_sizes() {
        let values: Vec<_> = (0..10_000).map(|i| Some(i * 7 % 2001 - 1000)).collect();
        let tree = tree_from(&values);
        let bytes = SOLUTIONS.map(|(_, serialize, _)| serialize(tree.clone()).len());
        println!("bajtova: {bytes:?}");
        // Isti delovi, samo drugim redom.
        assert_eq!(bytes[0], bytes[1]);
        assert!(bytes[2] < 30_000 && bytes[0] > 2 * bytes[2]);
    }

    #[test]
    fn random_trees() {
        fn grow(n: usize, span: usize, next: &mut impl FnMut(usize) -> usize) -> Tree {
            if n == 0 {
                return None;
            }
            let left = next(n);
            let mut node = TreeNode::new(next(2 * span + 1) as i32 - span as i32);
            node.left = grow(left, span, next);
            node.right = grow(n - 1 - left, span, next);
            Some(Rc::new(RefCell::new(node)))
        }
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for round in 0..4_000 {
            let n = next(30);
            let span = [0, 1, 9, 1000][round % 4];
            check(&grow(n, span, &mut next));
        }
    }
}
