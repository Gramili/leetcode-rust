//! Prvo visina: kad se zna koliko ima nivoa, svaki čvor ide odmah na konačno
//! mesto. Vreme O(n), dodatna memorija O(h), gde je h visina.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn level_order_bottom(
    // Prazno stablo je None.
    root: Option<Rc<RefCell<TreeNode>>>,
) -> Vec<Vec<i32>> {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    /// Broj nivoa u podstablu.
    fn height(spot: &Tree) -> usize {
        let Some(node) = spot else {
            return 0;
        };
        let node = node.borrow();
        1 + height(&node.left).max(height(&node.right))
    }

    /// `rows` su redovi za ovaj nivo i sve ispod njega. Redovi iznad su
    /// odsečeni, pa je ovaj nivo uvek poslednji.
    fn fill(spot: &Tree, rows: &mut [Vec<i32>]) {
        // Prazno mesto se proverava prvo: ispod najdubljeg čvora nema reda.
        let Some(node) = spot else {
            return;
        };
        let Some((own, deeper)) = rows.split_last_mut() else {
            return;
        };
        let node = node.borrow();
        own.push(node.val);
        fill(&node.left, deeper);
        fill(&node.right, deeper);
    }

    // Prvi prolaz samo broji, a drugi upisuje. Posle njega nema obrtanja.
    let mut out = vec![Vec::new(); height(&root)];
    fill(&root, &mut out);
    out
}
