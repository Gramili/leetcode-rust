//! Razvrstavanje: uz svaku vrednost zapiši dubinu, pa uredi po dubini.
//! Vreme O(n log n), dodatna memorija O(n).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn level_order(root: Option<Rc<RefCell<TreeNode>>>) -> Vec<Vec<i32>> {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    /// Spisak parova (dubina, vrednost), uvek levo podstablo pre desnog.
    fn visit(spot: &Tree, depth: usize, pairs: &mut Vec<(usize, i32)>) {
        let Some(node) = spot else {
            return;
        };
        let node = node.borrow();
        pairs.push((depth, node.val));
        visit(&node.left, depth + 1, pairs);
        visit(&node.right, depth + 1, pairs);
    }

    let mut pairs = Vec::new();
    visit(&root, 0, &mut pairs);

    // Poredi se samo dubina. Sortiranje je stabilno: jednaki ostaju u
    // zatečenom redosledu, a to je redosled sleva nadesno.
    pairs.sort_by_key(|&(depth, _)| depth);

    // Parovi iste dubine su sada jedan pored drugog.
    pairs
        .chunk_by(|a, b| a.0 == b.0)
        .map(|level| level.iter().map(|&(_, val)| val).collect())
        .collect()
}
