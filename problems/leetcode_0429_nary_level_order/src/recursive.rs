//! Rekurzija koja nosi dubinu: čvor se upisuje u red svog nivoa.
//! Vreme O(n), dodatna memorija O(h), gde je h visina.

use leetcode_types::NaryNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn level_order(root: Option<Rc<RefCell<NaryNode>>>) -> Vec<Vec<i32>> {
    fn visit(node: &NaryNode, depth: usize, out: &mut Vec<Vec<i32>>) {
        // Prvi dolazak na ovu dubinu. Roditelj je već upisan, pa nedostaje
        // tačno jedan red, nikad dva.
        if depth == out.len() {
            out.push(Vec::new());
        }
        // Čvor ne mora da čeka susede: dubina kaže u koji red ide.
        out[depth].push(node.val);
        // Deca redom, i zato je svaki nivo uređen sleva nadesno.
        for child in &node.children {
            visit(&child.borrow(), depth + 1, out);
        }
    }

    let mut out = Vec::new();
    // Samo koren može da nedostaje; u spisku dece praznih mesta nema.
    if let Some(root) = root {
        visit(&root.borrow(), 0, &mut out);
    }
    out
}
