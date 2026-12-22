//! Rekurzija naniže: dete dobije koliko još nedostaje do traženog zbira.
//! Vreme O(n), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn has_path_sum(root: Option<Rc<RefCell<TreeNode>>>, target_sum: i32) -> bool {
    /// Da li od `node` do nekog lista može da se sabere tačno `rest`?
    fn reaches(node: &Rc<RefCell<TreeNode>>, rest: i32) -> bool {
        let node = node.borrow();
        let rest = rest - node.val;
        if node.left.is_none() && node.right.is_none() {
            // Samo list sme da odgovori. Usput se za nulu ne pita ništa,
            // jer ispod mogu da budu i negativni brojevi.
            return rest == 0;
        }
        // Desna strana se gleda samo ako leva nije uspela. Za prazno mesto
        // is_some_and odmah daje false, bez novog poziva.
        node.left.as_ref().is_some_and(|next| reaches(next, rest))
            || node.right.as_ref().is_some_and(|next| reaches(next, rest))
    }

    // Prazno stablo nema nijedan put, pa odgovor nije true ni za nulu.
    root.as_ref().is_some_and(|root| reaches(root, target_sum))
}
