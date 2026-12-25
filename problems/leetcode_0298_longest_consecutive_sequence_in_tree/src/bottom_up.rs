//! Od dece ka roditelju: dete javi koliko je dug niz koji od njega počinje.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn longest_consecutive(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    /// Koliko detetov niz vredi roditelju: ceo, ili ništa.
    fn useful(spot: &Tree, parent: i32, best: &mut i32) -> i32 {
        let Some(node) = spot else {
            return 0;
        };
        let node = node.borrow();
        let left = useful(&node.left, node.val, best);
        let right = useful(&node.right, node.val, best);
        // Niz ide samo naniže, pa se bira jedna strana, a ne zbir obe.
        let here = 1 + left.max(right);
        // Upisuje se uvek, i kad roditelj neće moći da nastavi.
        *best = here.max(*best);
        if node.val == parent + 1 { here } else { 0 }
    }

    let mut best = 0;
    // Koren nema roditelja, a njegov odgovor se ionako ne koristi.
    useful(&root, 0, &mut best);
    best
}
