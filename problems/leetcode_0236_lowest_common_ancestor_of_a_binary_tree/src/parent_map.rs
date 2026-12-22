//! Zapiši svakom čvoru roditelja, pa se od p i od q penji ka korenu.
//! Vreme O(n), memorija O(n).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::collections::{HashMap, HashSet};
use std::rc::Rc;

pub fn lowest_common_ancestor(
    root: Option<Rc<RefCell<TreeNode>>>,
    p: Option<Rc<RefCell<TreeNode>>>,
    q: Option<Rc<RefCell<TreeNode>>>,
) -> Option<Rc<RefCell<TreeNode>>> {
    let (p, q, root) = (p?, q?, root?);
    let (p_val, q_val) = (p.borrow().val, q.borrow().val);

    // Vrednosti su različite, pa vrednost može da bude ključ.
    let mut parent: HashMap<i32, Rc<RefCell<TreeNode>>> = HashMap::new();
    let mut missing = 2;
    let mut waiting = vec![root];
    while let Some(node) = waiting.pop() {
        let inner = node.borrow();
        if inner.val == p_val || inner.val == q_val {
            missing -= 1;
            // Put naviše je za oba već upisan, ostatak stabla ne treba.
            if missing == 0 {
                break;
            }
        }
        for child in [&inner.right, &inner.left].into_iter().flatten() {
            parent.insert(child.borrow().val, Rc::clone(&node));
            waiting.push(Rc::clone(child));
        }
    }

    // Svi preci od p, zajedno sa njim. Samo koren nema roditelja.
    let mut above_p = HashSet::from([p_val]);
    let mut val = p_val;
    while let Some(up) = parent.get(&val) {
        val = up.borrow().val;
        above_p.insert(val);
    }
    // Prvi predak od q koji je i predak od p je najniži takav.
    let mut node = q;
    while !above_p.contains(&node.borrow().val) {
        let up = Rc::clone(parent.get(&node.borrow().val)?);
        node = up;
    }
    Some(node)
}
