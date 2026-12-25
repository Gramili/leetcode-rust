//! Redom levo, čvor, desno: podstablo je pretrage kad njegov deo niza raste.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

/// Šta se zna o vrednostima koje su do sada pročitane.
struct Walk {
    /// Koliko ih je pročitano; to je i mesto sledeće.
    count: i32,
    /// Poslednja pročitana vrednost.
    last: i32,
    /// Mesto na kom je počeo rastući deo koji još traje.
    run_start: i32,
    best: i32,
}

pub fn largest_bst_subtree(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    // Dobija čvor koji postoji: za prazna mesta se poziv i ne otvara.
    fn visit(node: &RefCell<TreeNode>, walk: &mut Walk) {
        let node = node.borrow();
        // Ovde počinje deo niza koji pripada ovom podstablu.
        let first = walk.count;
        if let Some(left) = &node.left {
            visit(left, walk);
        }
        if node.val <= walk.last {
            // Rast je prekinut, i nov rastući deo počinje ovom vrednošću.
            walk.run_start = walk.count;
        }
        walk.last = node.val;
        walk.count += 1;
        if let Some(right) = &node.right {
            visit(right, walk);
        }
        // Poslednja pročitana je poslednja i u ovom podstablu. Ono raste
        // od početka do kraja ako rast traje još od mesta first ili ranije.
        if walk.run_start <= first {
            walk.best = walk.best.max(walk.count - first);
        }
    }

    let mut walk = Walk {
        count: 0,
        last: i32::MIN,
        run_start: 0,
        best: 0,
    };
    if let Some(root) = &root {
        visit(root, &mut walk);
    }
    walk.best
}
