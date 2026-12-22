//! U dubinu, ali desno pre levog: prvi čvor koji se sretne na nekom nivou
//! je onaj koji se vidi. Vreme O(n); memorija O(h) za rekurziju.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn right_side_view(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<i32> {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    fn visit(node: &Tree, depth: usize, view: &mut Vec<i32>) {
        let Some(node) = node else { return };
        let node = node.borrow();
        // U nizu je po jedan broj za svaki nivo na kom je već neko bio.
        // Kad je dužina jednaka dubini, ovde je ovo prva poseta.
        if depth == view.len() {
            view.push(node.val);
        }
        // Desna strana ide prva, pa na svaki nivo stigne pre leve.
        visit(&node.right, depth + 1, view);
        // Levo se ne sme preskočiti: možda je dublje od desnog.
        visit(&node.left, depth + 1, view);
    }

    let mut view = Vec::new();
    visit(&root, 0, &mut view);
    view
}
