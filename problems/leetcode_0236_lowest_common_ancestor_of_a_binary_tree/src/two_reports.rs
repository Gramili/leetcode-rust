//! Rekurzija odozdo naviše: odgovor je čvor kome obe strane nešto jave.
//! Vreme O(n), memorija O(h) za otvorene pozive.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn lowest_common_ancestor(
    root: Option<Rc<RefCell<TreeNode>>>,
    p: Option<Rc<RefCell<TreeNode>>>,
    q: Option<Rc<RefCell<TreeNode>>>,
) -> Option<Rc<RefCell<TreeNode>>> {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    // Javlja naviše: None ako ispod nema nijednog, p ili q ako je tu samo
    // jedan, a zajedničkog pretka ako su tu oba.
    fn report(spot: &Tree, p: i32, q: i32) -> Tree {
        let node = spot.as_ref()?;
        let inner = node.borrow();
        if inner.val == p || inner.val == q {
            // Ispod se ne gleda. Ako je drugi tu, ovaj čvor je odgovor; ako
            // nije, javiće ga neko drugi, jer sigurno postoji.
            return Some(Rc::clone(node));
        }
        let left = report(&inner.left, p, q);
        let right = report(&inner.right, p, q);
        match (left, right) {
            // Dva javljanja: p i q su sa različitih strana ovog čvora.
            (Some(_), Some(_)) => Some(Rc::clone(node)),
            // Najviše jedno: prosledi ga naviše bez izmene.
            (found, None) | (None, found) => found,
        }
    }

    report(&root, p?.borrow().val, q?.borrow().val)
}
