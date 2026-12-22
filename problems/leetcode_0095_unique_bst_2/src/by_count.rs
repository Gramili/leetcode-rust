//! Po broju čvorova: oblik zavisi samo od broja, a brojevi se pomere.
//! Vreme O(n · Cₙ), memorija O(n · Cₙ). Svako stablo ima svoje čvorove.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn generate_trees(n: i32) -> Vec<Option<Rc<RefCell<TreeNode>>>> {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    /// Nova kopija stabla u kojoj je svaki broj veći za shift.
    fn shifted(tree: &Tree, shift: i32) -> Tree {
        // Prazno stablo nema šta da se kopira: ? odmah vraća None.
        let node = tree.as_ref()?.borrow();
        Some(Rc::new(RefCell::new(TreeNode {
            val: node.val + shift,
            left: shifted(&node.left, shift),
            right: shifted(&node.right, shift),
        })))
    }

    // shapes[k] su sva stabla sa brojevima od 1 do k.
    let mut shapes: Vec<Vec<Tree>> = vec![vec![None]];
    for count in 1..=n {
        let mut trees = Vec::new();
        for root in 1..=count {
            // Levo su brojevi 1..root - 1, a to je već gotov spisak.
            let lefts = &shapes[(root - 1) as usize];
            // Desno ih je count - root. Oblici su isti kao za 1, 2, 3, ...,
            // samo svaki broj treba uvećati za root.
            let rights = &shapes[(count - root) as usize];
            for left in lefts {
                for right in rights {
                    // Obe strane se kopiraju, pa nijedan čvor nije u dva
                    // stabla i svako sme da se menja bez obzira na druga.
                    trees.push(Some(Rc::new(RefCell::new(TreeNode {
                        val: root,
                        left: shifted(left, 0),
                        right: shifted(right, root),
                    }))));
                }
            }
        }
        shapes.push(trees);
    }

    // Traži se samo poslednji spisak; manja stabla se ovde oslobađaju.
    shapes.pop().unwrap_or_default()
}
