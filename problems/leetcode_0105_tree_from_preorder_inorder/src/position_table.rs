//! Tabela mesta: za svaku vrednost se unapred upiše gde je u inorderu.
//! Vreme O(n), dodatna memorija O(n).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::collections::HashMap;
use std::ops::Range;
use std::rc::Rc;

pub fn build_tree(
    // Redom: čvor, pa levo, pa desno.
    preorder: Vec<i32>,
    // Redom: levo, pa čvor, pa desno.
    inorder: Vec<i32>,
) -> Option<Rc<RefCell<TreeNode>>> {
    // `range` su mesta u inorderu koja pripadaju traženom podstablu.
    fn build(
        roots: &mut impl Iterator<Item = i32>,
        places: &HashMap<i32, usize>,
        range: Range<usize>,
    ) -> Option<Rc<RefCell<TreeNode>>> {
        // Bez ove provere bi prazno podstablo uzelo tuđ koren.
        if range.is_empty() {
            return None;
        }

        // Preorder se samo čita redom: sledeći broj je koren baš ovog
        // podstabla.
        let val = roots.next()?;
        // Jedno čitanje tabele umesto prolaska kroz ceo isečak.
        let middle = places[&val];

        let mut node = TreeNode::new(val);
        // Levo mora prvo, jer su brojevi za levo prvi i u preorderu.
        node.left = build(roots, places, range.start..middle);
        node.right = build(roots, places, middle + 1..range.end);
        Some(Rc::new(RefCell::new(node)))
    }

    // Vrednosti su različite, pa svaka ima tačno jedno mesto.
    let mut places = HashMap::with_capacity(inorder.len());
    for (place, &val) in inorder.iter().enumerate() {
        places.insert(val, place);
    }
    build(&mut preorder.into_iter(), &places, 0..inorder.len())
}
