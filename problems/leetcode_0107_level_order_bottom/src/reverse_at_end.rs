//! Obrtanje na kraju: nivoi odozgo naniže, pa se obrne spisak nivoa.
//! Vreme O(n), dodatna memorija O(n) za najširi nivo.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::mem;
use std::rc::Rc;

pub fn level_order_bottom(
    // Prazno stablo je None.
    root: Option<Rc<RefCell<TreeNode>>>,
) -> Vec<Vec<i32>> {
    let mut out = Vec::new();
    // Nivo koji se čita, i nivo koji se usput skuplja za sledeći krug.
    let mut current: Vec<Rc<RefCell<TreeNode>>> = root.into_iter().collect();
    let mut next = Vec::new();

    while !current.is_empty() {
        let mut level = Vec::with_capacity(current.len());
        for node in current.drain(..) {
            let node = node.borrow();
            level.push(node.val);
            next.extend(node.left.clone());
            next.extend(node.right.clone());
        }
        // Na kraj, iako je dublji nivo u rezultatu ispred. Dodavanje na
        // kraj ne pomera nikoga.
        out.push(level);
        mem::swap(&mut current, &mut next);
    }

    // Menja se samo redosled nivoa. Brojevi u njima se ne pomeraju, jer
    // spoljni niz čuva samo adresu i dužinu svakog reda.
    out.reverse();
    out
}
