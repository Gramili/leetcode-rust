//! Tabela mesta, a koreni se uzimaju sa kraja postordera: prvo desno dete.
//! Vreme O(n), dodatna memorija O(n).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::collections::HashMap;
use std::ops::Range;
use std::rc::Rc;

pub fn build_tree(
    // Redom: levo, pa čvor, pa desno.
    inorder: Vec<i32>,
    // Redom: levo, pa desno, pa čvor.
    mut postorder: Vec<i32>,
) -> Option<Rc<RefCell<TreeNode>>> {
    // `range` su mesta u inorderu koja pripadaju traženom podstablu.
    fn build(
        roots: &mut Vec<i32>,
        places: &HashMap<i32, usize>,
        range: Range<usize>,
    ) -> Option<Rc<RefCell<TreeNode>>> {
        // Bez ove provere bi prazno podstablo uzelo tuđ koren.
        if range.is_empty() {
            return None;
        }

        // Na kraju niza je uvek koren podstabla koje je na redu. Kad se
        // uzme, na kraju ostaje koren sledećeg.
        let val = roots.pop()?;
        let middle = places[&val];

        let mut node = TreeNode::new(val);
        // Ispred korena je u postorderu desno podstablo, a tek ispred njega
        // levo. Zato desno mora prvo da uzme svoje brojeve sa kraja.
        node.right = build(roots, places, middle + 1..range.end);
        node.left = build(roots, places, range.start..middle);
        Some(Rc::new(RefCell::new(node)))
    }

    // Vrednosti su različite, pa svaka ima tačno jedno mesto.
    let mut places = HashMap::with_capacity(inorder.len());
    for (place, &val) in inorder.iter().enumerate() {
        places.insert(val, place);
    }
    build(&mut postorder, &places, 0..inorder.len())
}
