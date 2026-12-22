//! Dva prolaza sa nizom umesto mape: prvo se nađu svi čvorovi i dobiju
//! prazne kopije, pa se kopije povežu. Vrednost je mesto u nizu.
//! Vreme O(n + e), dodatna memorija O(n) za dva niza.

use leetcode_types::{Graph, GraphNode};
use std::cell::RefCell;
use std::rc::Rc;

pub fn clone_graph(node: Graph) -> Graph {
    type Link = Rc<RefCell<GraphNode>>;

    /// Napravi praznu kopiju za `val`, ako je još nema. Vraća da li je
    /// kopija upravo nastala, to jest da li je čvor viđen prvi put.
    fn fresh(copies: &mut Vec<Option<Link>>, val: i32) -> bool {
        let at = val as usize;
        if copies.len() <= at {
            copies.resize(at + 1, None);
        }
        if copies[at].is_some() {
            return false;
        }
        copies[at] = Some(Rc::new(RefCell::new(GraphNode::new(val))));
        true
    }

    let root = node?;
    // Vrednosti su 1..=n bez ponavljanja, pa je vrednost i indeks.
    let mut copies: Vec<Option<Link>> = Vec::new();
    fresh(&mut copies, root.borrow().val);
    // Prvi prolaz: originali redom kojim su nađeni. Niz je ujedno i
    // red čekanja: `at` je prvi koji još nije pregledan.
    let mut originals = vec![root];
    let mut at = 0;
    while at < originals.len() {
        let node = Rc::clone(&originals[at]);
        for next in &node.borrow().neighbors {
            if fresh(&mut copies, next.borrow().val) {
                originals.push(Rc::clone(next));
            }
        }
        at += 1;
    }

    // Drugi prolaz: svi čvorovi već imaju kopiju, pa je svaka grana
    // samo prepis iz niza.
    let copy_of = |val: i32| copies[val as usize].clone().unwrap();
    for node in &originals {
        let node = node.borrow();
        let neighbors = node.neighbors.iter();
        let neighbors = neighbors.map(|next| copy_of(next.borrow().val));
        copy_of(node.val).borrow_mut().neighbors = neighbors.collect();
    }
    // Rezultat je kopija čvora koji je predat.
    let first = originals[0].borrow().val;
    Some(copy_of(first))
}
