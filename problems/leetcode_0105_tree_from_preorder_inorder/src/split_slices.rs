//! Sečenje nizova: koren je prvi u preorderu, a mesto mu se traži redom.
//! Vreme O(n²), dodatna memorija O(h), gde je h visina stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn build_tree(
    // Redom: čvor, pa levo, pa desno.
    preorder: Vec<i32>,
    // Redom: levo, pa čvor, pa desno.
    inorder: Vec<i32>,
) -> Option<Rc<RefCell<TreeNode>>> {
    // Oba isečka uvek opisuju isto podstablo, samo različitim redom.
    fn build(
        // Deo za ovo podstablo, isečen iz oba zapisa.
        preorder: &[i32],
        inorder: &[i32],
    ) -> Option<Rc<RefCell<TreeNode>>> {
        // Koren je prvi u preorderu. Prazan isečak je prazno podstablo, i
        // tada ? odmah vraća None.
        let (&val, rest) = preorder.split_first()?;

        // Levo od korena je u inorderu celo levo podstablo, pa je mesto
        // korena ujedno i broj čvorova u njemu.
        let left_len = inorder.iter().position(|&x| x == val)?;

        // Iza korena u preorderu prvo stoji celo levo podstablo, pa desno.
        // Dužina je poznata, pa je poznato i gde se seče.
        let (left_pre, right_pre) = rest.split_at(left_len);

        let mut node = TreeNode::new(val);
        node.left = build(left_pre, &inorder[..left_len]);
        // Sam koren se u inorderu preskače.
        node.right = build(right_pre, &inorder[left_len + 1..]);
        Some(Rc::new(RefCell::new(node)))
    }

    build(&preorder, &inorder)
}
