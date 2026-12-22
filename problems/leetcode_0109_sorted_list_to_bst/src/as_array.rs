//! Prepis u niz: u nizu se do sredine stiže odmah, a dalje je sve poznato.
//! Vreme O(n), dodatna memorija O(n).

use leetcode_types::{ListNode, TreeNode};
use std::cell::RefCell;
use std::rc::Rc;

pub fn sorted_list_to_bst(
    // Uređena lista; prazna je None.
    head: Option<Box<ListNode>>,
) -> Option<Rc<RefCell<TreeNode>>> {
    // Srednji element je koren, a delovi oko njega su podstabla.
    fn build(values: &[i32]) -> Option<Rc<RefCell<TreeNode>>> {
        let (left, rest) = values.split_at(values.len() / 2);
        // Prazan deo nema prvi element, i upitnik vraća None.
        let (&val, right) = rest.split_first()?;
        Some(Rc::new(RefCell::new(TreeNode {
            val,
            left: build(left),
            right: build(right),
        })))
    }

    // Lista se pročita jednom, od početka do kraja. Pročitan čvor više ne
    // treba, pa se odmah i oslobodi. Dužina se ne zna, a mesto za 64 broja
    // štedi ponovna zauzimanja kod kratkih lista.
    let mut values = Vec::with_capacity(64);
    let mut node = head;
    while let Some(current) = node {
        values.push(current.val);
        node = current.next;
    }
    build(&values)
}
