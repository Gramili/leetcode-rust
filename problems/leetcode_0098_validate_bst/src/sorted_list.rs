//! Prepiši vrednosti redom obilaska, pa proveri da li niz strogo raste.
//! Vreme O(n), dodatna memorija O(n).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn is_valid_bst(root: Option<Rc<RefCell<TreeNode>>>) -> bool {
    // Kraće ime za mesto u kom čvor možda stoji.
    type Link = Option<Rc<RefCell<TreeNode>>>;

    // Obilazak levo, čvor, desno. Isti je kao u zadatku 94.
    fn collect(spot: &Link, values: &mut Vec<i32>) {
        let Some(node) = spot else {
            return;
        };
        let node = node.borrow();
        collect(&node.left, values);
        values.push(node.val);
        collect(&node.right, values);
    }

    let mut values = Vec::new();
    collect(&root, &mut values);

    // Stablo je ispravno tačno onda kad je svaki broj manji od sledećeg.
    // Poređenje je strogo, jer jednake vrednosti nisu dozvoljene.
    values.windows(2).all(|pair| pair[0] < pair[1])
}
