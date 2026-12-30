//! Niz zbirova na putu od korena: u svakom čvoru se pregledaju svi.
//! Vreme O(n · h), dodatna memorija O(h), ali jedan obilazak stabla.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn path_sum(root: Option<Rc<RefCell<TreeNode>>>, target_sum: i32) -> i32 {
    /// `above` su zbirovi od korena do svakog pretka, i nula na početku.
    fn visit(node: &Rc<RefCell<TreeNode>>, target: i64, above: &mut Vec<i64>) -> i32 {
        let node = node.borrow();
        // Poslednji u nizu je zbir do roditelja.
        let sum = above[above.len() - 1] + i64::from(node.val);
        let wanted = sum - target;
        // Svaki raniji zbir jednak traženom je početak jednog puta.
        let mut count = above.iter().map(|&s| i32::from(s == wanted)).sum();
        above.push(sum);
        for child in [&node.left, &node.right].into_iter().flatten() {
            count += visit(child, target, above);
        }
        // Brat ne sme da vidi zbir iz ove grane.
        above.pop();
        count
    }

    root.map_or(0, |root| visit(&root, i64::from(target_sum), &mut vec![0]))
}
