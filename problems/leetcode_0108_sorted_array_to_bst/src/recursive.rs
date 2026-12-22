//! Rekurzija po isečku: srednji element je koren, a delovi su podstabla.
//! Vreme O(n), dodatna memorija O(log n). Izabrano rešenje.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn sorted_array_to_bst(
    // Strogo rastući niz.
    nums: Vec<i32>,
) -> Option<Rc<RefCell<TreeNode>>> {
    // Isečak je par (adresa, dužina), pa se brojevi nigde ne kopiraju.
    fn build(values: &[i32]) -> Option<Rc<RefCell<TreeNode>>> {
        // Za paran broj elemenata ovo je desni od dva srednja.
        let (left, rest) = values.split_at(values.len() / 2);
        // Prvi u desnoj polovini je koren, a ostalo ide desno od njega.
        // Za prazan isečak nema prvog, i upitnik odmah vraća None.
        let (&val, right) = rest.split_first()?;

        // Oba dela su manja od celog i razlikuju se najviše za jedan.
        Some(Rc::new(RefCell::new(TreeNode {
            val,
            left: build(left),
            right: build(right),
        })))
    }

    build(&nums)
}
