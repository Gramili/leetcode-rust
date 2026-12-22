use std::cell::RefCell;
use std::rc::{Rc, Weak};

pub struct Node {
    pub name: String,
    pub child: RefCell<Option<Rc<Node>>>,
    // Pogled nagore: ne broji se kao vlasnik.
    pub parent: RefCell<Weak<Node>>,
}

fn node(name: &str) -> Rc<Node> {
    Rc::new(Node {
        name: name.to_string(),
        child: RefCell::new(None),
        parent: RefCell::new(Weak::new()),
    })
}

pub fn run(text: &str) -> String {
    let a = node(text);
    let b = node("b");
    *a.child.borrow_mut() = Some(Rc::clone(&b));
    *b.parent.borrow_mut() = Rc::downgrade(&a);
    let strong = Rc::strong_count(&a);
    drop(a);
    // Roditelja više nema, i to se vidi kao None.
    let gone = b.parent.borrow().upgrade().is_none();
    format!("{strong} {gone}")
}
