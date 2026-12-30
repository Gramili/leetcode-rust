//! Desno podstablo se penje na mesto obrisanog čvora, a celo levo se okači
//! ispod najmanjeg u desnom. Kratko, ali stablo raste u dubinu.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn delete_node(root: Option<Rc<RefCell<TreeNode>>>, key: i32) -> Option<Rc<RefCell<TreeNode>>> {
    // Obična pretraga, uz pamćenje poslednjeg čvora iznad.
    let mut parent: Option<Rc<RefCell<TreeNode>>> = None;
    let mut spot = root.clone();
    let (left, right) = loop {
        // Prazno mesto: ključa nema, pa se vraća isto stablo.
        let Some(node) = spot else { return root };
        let mut inner = node.borrow_mut();
        if key == inner.val {
            break (inner.left.take(), inner.right.take());
        }
        spot = if key < inner.val {
            inner.left.clone()
        } else {
            inner.right.clone()
        };
        drop(inner);
        parent = Some(node);
    };

    let top = if let Some(right) = right {
        let mut lowest = Rc::clone(&right);
        loop {
            // Kopija veze, da pozajmica ne bi trajala do sledećeg kruga.
            let Some(lower) = lowest.borrow().left.clone() else {
                break;
            };
            lowest = lower;
        }
        // Sve levo je manje od svega desnog, pa ovde red ostaje ispravan.
        lowest.borrow_mut().left = left;
        Some(right)
    } else {
        left
    };
    let Some(parent) = parent else {
        return top; // obrisan je koren, pa je vrh sada drugi čvor
    };
    let mut parent = parent.borrow_mut();
    // Strana se zna po vrednosti: istim putem se i sišlo.
    if key < parent.val {
        parent.left = top;
    } else {
        parent.right = top;
    }
    root
}
