//! Oblik kao kod gomile: mesta su numerisana po nivoima, a vrednosti se
//! upisuju redom levo, čvor, desno. Vreme O(n), dodatna memorija O(log n).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn sorted_array_to_bst(
    // Strogo rastući niz.
    nums: Vec<i32>,
) -> Option<Rc<RefCell<TreeNode>>> {
    // Koren je mesto 0, a deca mesta at su 2 · at + 1 i 2 · at + 2.
    // Mesta od 0 do count - 1 postoje, a sva ostala su prazna.
    fn build(
        at: usize,
        count: usize,
        values: &mut impl Iterator<Item = i32>,
    ) -> Option<Rc<RefCell<TreeNode>>> {
        if at >= count {
            return None;
        }
        // Levo podstablo prvo uzme svoje vrednosti, i to najmanje...
        let left = build(2 * at + 1, count, values);
        // ...zatim ovaj čvor uzima prvu slobodnu...
        let val = values.next()?;
        // ...a desno podstablo dobija ono što je posle nje.
        let right = build(2 * at + 2, count, values);
        Some(Rc::new(RefCell::new(TreeNode { val, left, right })))
    }

    build(0, nums.len(), &mut nums.into_iter())
}
