//! Sečenje nizova: koren je poslednji u postorderu, a traži se redom.
//! Vreme O(n²), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn build_tree(
    // Redom: levo, pa čvor, pa desno.
    inorder: Vec<i32>,
    // Redom: levo, pa desno, pa čvor.
    postorder: Vec<i32>,
) -> Option<Rc<RefCell<TreeNode>>> {
    // Oba isečka uvek opisuju isto podstablo, samo različitim redom.
    fn build(
        // Deo za ovo podstablo, isečen iz oba zapisa.
        inorder: &[i32],
        postorder: &[i32],
    ) -> Option<Rc<RefCell<TreeNode>>> {
        // Koren se zapisuje posle oba podstabla, pa stoji na kraju. Prazan
        // isečak je prazno podstablo, i tada ? odmah vraća None.
        let (&val, rest) = postorder.split_last()?;

        // Koliko je brojeva levo od korena, toliko čvorova ima levo
        // podstablo.
        let left_len = inorder.iter().position(|&x| x == val)?;

        // Ostatak postordera je celo levo podstablo, pa celo desno. Oba
        // niza se zato seku na istoj dužini, od početka.
        let (left_post, right_post) = rest.split_at(left_len);

        let mut node = TreeNode::new(val);
        node.left = build(&inorder[..left_len], left_post);
        // Sam koren se u inorderu preskače.
        node.right = build(&inorder[left_len + 1..], right_post);
        Some(Rc::new(RefCell::new(node)))
    }

    build(&inorder, &postorder)
}
