//! Prepiši vrednosti, sortiraj ih, pa ih upiši nazad istim redom.
//! Vreme O(n log n), dodatna memorija O(n).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn recover_tree(root: &mut Option<Rc<RefCell<TreeNode>>>) {
    // Kraće ime za mesto u kom čvor možda stoji.
    type Link = Option<Rc<RefCell<TreeNode>>>;

    /// Prvi obilazak: prepiši vrednosti, redom levo, čvor, desno.
    fn read(spot: &Link, values: &mut Vec<i32>) {
        if let Some(node) = spot {
            let node = node.borrow();
            read(&node.left, values);
            values.push(node.val);
            read(&node.right, values);
        }
    }

    /// Drugi obilazak, istim redom: svaki čvor dobija sledeću vrednost.
    fn write(spot: &Link, values: &mut impl Iterator<Item = i32>) {
        if let Some(node) = spot {
            // Veza ka čvoru je obična referenca, a ipak se čvor menja.
            // To dozvoljava RefCell: pravilo se proverava pri izvršavanju.
            let mut node = node.borrow_mut();
            write(&node.left, values);
            if let Some(val) = values.next() {
                node.val = val;
            }
            write(&node.right, values);
        }
    }

    let mut values = Vec::new();
    read(root, &mut values);
    // U ispravnom stablu je ovaj niz uređen, pa ga sortiranje popravlja
    // ma koliko vrednosti bilo na pogrešnom mestu.
    values.sort_unstable();
    write(root, &mut values.into_iter());
}
