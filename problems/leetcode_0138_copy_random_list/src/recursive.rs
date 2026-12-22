//! Lista sa `random` je graf, pa se kopira kao graf: pretragom u dubinu,
//! uz mapu starih na nove. Kopija čvora traži kopije oba suseda.
//! Vreme O(n), dodatna memorija O(n) za mapu i otvorene pozive.

use leetcode_types::{RandomList, RandomNode};
use std::cell::RefCell;
use std::collections::HashMap;
use std::rc::{Rc, Weak};

pub fn copy_random_list(head: RandomList) -> RandomList {
    type Link = Rc<RefCell<RandomNode>>;
    type Copies = HashMap<*const RefCell<RandomNode>, Link>;

    /// Kopija čvora `node` i svega što je od njega dostižno.
    fn copy(node: &Link, copies: &mut Copies) -> Link {
        // Već kopiran: random koji vodi unazad ne sme da pravi drugu
        // kopiju istog čvora.
        if let Some(done) = copies.get(&Rc::as_ptr(node)) {
            return Rc::clone(done);
        }
        let val = node.borrow().val;
        let fresh = Rc::new(RefCell::new(RandomNode::new(val)));
        copies.insert(Rc::as_ptr(node), Rc::clone(&fresh));
        let original = node.borrow();
        // Prvo cela lista iza ovog čvora, pa tek onda random: kad se
        // vrati, kopija svakog čvora već postoji.
        let next = original.next.as_ref().map(|after| copy(after, copies));
        let target = original.random.as_ref().and_then(Weak::upgrade);
        let random = target.map(|to| Rc::downgrade(&copy(&to, copies)));
        let mut twin = fresh.borrow_mut();
        twin.next = next;
        twin.random = random;
        drop(twin);
        fresh
    }

    let mut copies = Copies::new();
    head.map(|first| copy(&first, &mut copies))
}
