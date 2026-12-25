//! Bez rekurzije: čvorovi se poređaju u niz tako da je roditelj ispred dece,
//! pa se niz obradi otpozadi. Vreme O(n), dodatna memorija O(n).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn rob(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    // Za svaki čvor: mesto roditelja, zbir bez kuće i zbir sa njom.
    let mut sums: Vec<(usize, i32, i32)> = Vec::new();
    // Koren nema roditelja, pa kao da je sam sebi roditelj.
    let mut waiting = Vec::from_iter(root.map(|node| (node, 0)));
    while let Some((node, parent)) = waiting.pop() {
        let node = node.borrow();
        let here = sums.len();
        // Za početak: preskočena kuća daje 0, a uzeta svoj iznos.
        sums.push((parent, 0, node.val));
        for child in [&node.left, &node.right].into_iter().flatten() {
            waiting.push((child.clone(), here));
        }
    }
    // Otpozadi je svako dete gotovo pre roditelja, i samo mu javi svoje.
    for i in (1..sums.len()).rev() {
        let (parent, skip, take) = sums[i];
        sums[parent].1 += skip.max(take);
        sums[parent].2 += skip;
    }
    // Stablo ima bar jedan čvor; za prazno bi odgovor bio 0.
    sums.first().map_or(0, |&(_, skip, take)| skip.max(take))
}
