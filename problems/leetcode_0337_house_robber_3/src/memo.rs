//! Isto pravilo, ali se odgovor za svaki čvor zapiše u mapu.
//! Vreme O(n), dodatna memorija O(n).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::collections::HashMap;
use std::rc::Rc;

pub fn rob(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    type Tree = Option<Rc<RefCell<TreeNode>>>;
    // Ključ je adresa čvora: vrednosti se ponavljaju, a adrese ne.
    type Known = HashMap<*const RefCell<TreeNode>, i32>;

    fn best(spot: &Tree, known: &mut Known) -> i32 {
        let Some(rc) = spot else { return 0 };
        if let Some(&answer) = known.get(&Rc::as_ptr(rc)) {
            return answer;
        }
        let node = rc.borrow();
        let skip = best(&node.left, known) + best(&node.right, known);
        let mut take = node.val;
        for child in [&node.left, &node.right].into_iter().flatten() {
            let child = child.borrow();
            // Unuci su već u mapi: obišli su ih pozivi za decu.
            take += best(&child.left, known) + best(&child.right, known);
        }
        let answer = skip.max(take);
        known.insert(Rc::as_ptr(rc), answer);
        answer
    }

    best(&root, &mut HashMap::new())
}
