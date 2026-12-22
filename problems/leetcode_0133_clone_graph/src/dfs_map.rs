//! Pretraga u dubinu sa mapom starih na nove: čvor se kopira, upiše u
//! mapu, pa se rekurzijom kopiraju njegovi susedi.
//! Vreme O(n + e), dodatna memorija O(n) za mapu i otvorene pozive.

use leetcode_types::{Graph, GraphNode};
use std::cell::RefCell;
use std::collections::HashMap;
use std::rc::Rc;

pub fn clone_graph(node: Graph) -> Graph {
    type Link = Rc<RefCell<GraphNode>>;

    /// Kopija čvora `node`, sa kopijama svih suseda.
    fn copy(node: &Link, copies: &mut HashMap<i32, Link>) -> Link {
        let val = node.borrow().val;
        // Ovaj čvor je već kopiran: vrati tu kopiju. Bez ove provere
        // bi krug u grafu vrteo rekurziju zauvek.
        if let Some(done) = copies.get(&val) {
            return Rc::clone(done);
        }
        let fresh = Rc::new(RefCell::new(GraphNode::new(val)));
        // Kopija ulazi u mapu PRE suseda: sused koji vodi nazad ovde
        // mora da je nađe.
        copies.insert(val, Rc::clone(&fresh));
        let original = node.borrow();
        // Kopija se ne drži pozajmljenom dok rekurzija radi.
        let neighbors: Vec<Link> = original
            .neighbors
            .iter()
            .map(|next| copy(next, copies))
            .collect();
        fresh.borrow_mut().neighbors = neighbors;
        fresh
    }

    // Vrednosti su različite, pa vrednost služi kao ime čvora.
    let mut copies = HashMap::new();
    node.map(|root| copy(&root, &mut copies))
}
