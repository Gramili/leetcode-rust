//! Rekurzija koja nosi dubinu: čvor se upisuje u red svog nivoa.
//! Vreme O(n), dodatna memorija O(h), gde je h visina.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn level_order(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<Vec<i32>> {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    fn visit(spot: &Tree, depth: usize, out: &mut Vec<Vec<i32>>) {
        // Prazno mesto ne pripada nijednom nivou.
        let Some(node) = spot else {
            return;
        };
        let node = node.borrow();
        // Prvi dolazak na ovu dubinu. Roditelj je već upisan, pa nedostaje
        // tačno jedan red, nikad dva.
        if depth == out.len() {
            out.push(Vec::new());
        }
        // Čvor ne mora da čeka susede: dubina kaže u koji red ide.
        out[depth].push(node.val);
        // Levo pre desnog, i zato je svaki red uređen sleva nadesno.
        visit(&node.left, depth + 1, out);
        visit(&node.right, depth + 1, out);
    }

    let mut out = Vec::new();
    visit(&root, 0, &mut out);
    out
}
