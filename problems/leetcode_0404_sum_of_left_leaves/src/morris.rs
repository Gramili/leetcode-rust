//! Morisov obilazak: list prepoznaje roditelj, a put nazad ide kroz niti.
//! Vreme O(n), dodatna memorija O(1), a stablo na kraju ostaje isto.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn sum_of_left_leaves(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    /// Vrednost čvora ako je list, inače ništa.
    fn leaf_value(node: &RefCell<TreeNode>) -> Option<i32> {
        let node = node.borrow();
        (node.left.is_none() && node.right.is_none()).then_some(node.val)
    }

    let mut total = 0;
    let mut current = root;
    while let Some(node) = current {
        let left = node.borrow().left.clone();
        let Some(left) = left else {
            // Desna veza vodi u desno dete, ili kroz nit nazad do pretka.
            current = node.borrow().right.clone();
            continue;
        };
        if let Some(val) = leaf_value(&left) {
            // Levi list je gotov odavde. U njega se ne silazi, pa u
            // njegovu desnu vezu nikad i ne dođe nit.
            total += val;
            current = node.borrow().right.clone();
            continue;
        }

        // Najdesniji čvor levog podstabla: iz njega se vraća nazad.
        let mut last = left.clone();
        loop {
            let next = last.borrow().right.clone();
            match next {
                // Obična veza udesno.
                Some(next) if !Rc::ptr_eq(&next, &node) => last = next,
                // Nit već postoji: levo je obiđeno. Briše se i ide desno.
                Some(_) => {
                    last.borrow_mut().right = None;
                    current = node.borrow().right.clone();
                    break;
                }
                // Prvi dolazak: ostavi nit do čvora node, pa siđi levo.
                None => {
                    last.borrow_mut().right = Some(node.clone());
                    current = Some(left);
                    break;
                }
            }
        }
    }
    total
}
