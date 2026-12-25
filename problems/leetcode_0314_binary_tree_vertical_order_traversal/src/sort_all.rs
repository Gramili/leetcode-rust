//! U dubinu, pa sortiranje: svaki čvor zapamti kolonu i dubinu, a poredak
//! se napravi na kraju. Vreme O(n log n), memorija O(n).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn vertical_order(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<Vec<i32>> {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    fn visit(node: &Tree, col: i32, row: i32, seen: &mut Vec<(i32, i32, i32)>) {
        let Some(node) = node else { return };
        let node = node.borrow();
        seen.push((col, row, node.val));
        // Levo pre desnog: na istoj dubini levlji čvor uđe u spisak ranije.
        visit(&node.left, col - 1, row + 1, seen);
        visit(&node.right, col + 1, row + 1, seen);
    }

    let mut seen = Vec::new();
    visit(&root, 0, 0, &mut seen);
    // Vrednost ne sme u ključ. Kad su i kolona i dubina iste, stabilno
    // sortiranje ostavi redosled obilaska, a to je baš sleva nadesno.
    seen.sort_by_key(|&(col, row, _)| (col, row));
    // Jednake kolone su sada jedna do druge.
    seen.chunk_by(|a, b| a.0 == b.0)
        .map(|column| column.iter().map(|&(_, _, val)| val).collect())
        .collect()
}
