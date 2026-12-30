//! Petlja koja pamti roditelja. Vrednosti se ne diraju: na mesto obrisanog
//! čvora dolazi sam čvor sledbenik, sa novim vezama.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn delete_node(root: Option<Rc<RefCell<TreeNode>>>, key: i32) -> Option<Rc<RefCell<TreeNode>>> {
    type Link = Rc<RefCell<TreeNode>>;

    /// Spaja decu obrisanog čvora i vraća čvor koji staje na vrh.
    fn join(left: Link, right: Link) -> Link {
        // Silazi se levo; `above` je uvek roditelj čvora `next`.
        let mut above = Rc::clone(&right);
        let Some(mut next) = right.borrow().left.clone() else {
            // Desno dete nema levo, pa je sledbenik ono samo.
            right.borrow_mut().left = Some(left);
            return right;
        };
        loop {
            // Kopija veze, da pozajmica ne bi trajala do sledećeg kruga.
            let Some(lower) = next.borrow().left.clone() else {
                break;
            };
            above = next;
            next = lower;
        }
        // Na mesto sledbenika dolazi ono što je bilo desno od njega.
        above.borrow_mut().left = next.borrow_mut().right.take();
        next.borrow_mut().left = Some(left);
        next.borrow_mut().right = Some(right);
        next
    }

    // Obična pretraga, uz pamćenje poslednjeg čvora iznad.
    let mut parent: Option<Link> = None;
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

    let top = match (left, right) {
        (Some(left), Some(right)) => Some(join(left, right)),
        // Najviše jedno dete: ono se penje, ili mesto ostaje prazno.
        (left, right) => left.or(right),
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
