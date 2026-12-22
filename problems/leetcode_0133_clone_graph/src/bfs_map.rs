//! Pretraga u širinu sa mapom starih na nove: kopija nastaje čim se čvor
//! prvi put vidi, a susede dobija kad on izađe iz reda.
//! Vreme O(n + e), dodatna memorija O(n) za mapu i red.

use leetcode_types::{Graph, GraphNode};
use std::cell::RefCell;
use std::collections::{HashMap, VecDeque};
use std::rc::Rc;

pub fn clone_graph(node: Graph) -> Graph {
    let root = node?;
    let fresh = |val| Rc::new(RefCell::new(GraphNode::new(val)));
    let val = root.borrow().val;
    let first = fresh(val);
    // Vrednost -> kopija. Ko je u mapi, već je viđen i već je u redu.
    let mut copies = HashMap::from([(val, Rc::clone(&first))]);
    let mut queue = VecDeque::from([root]);

    while let Some(node) = queue.pop_front() {
        let node = node.borrow();
        let mut neighbors = Vec::with_capacity(node.neighbors.len());
        for next in &node.neighbors {
            let val = next.borrow().val;
            // Prvi put viđen: napravi kopiju i stavi original u red.
            let copy = copies.entry(val).or_insert_with(|| {
                queue.push_back(Rc::clone(next));
                fresh(val)
            });
            neighbors.push(Rc::clone(copy));
        }
        copies[&node.val].borrow_mut().neighbors = neighbors;
    }
    Some(first)
}
