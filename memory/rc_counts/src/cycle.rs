use std::cell::RefCell;
use std::rc::Rc;

pub struct Node {
    pub name: String,
    pub other: RefCell<Option<Rc<Node>>>,
}

fn node(name: &str) -> Rc<Node> {
    Rc::new(Node {
        name: name.to_string(),
        other: RefCell::new(None),
    })
}

pub fn run(text: &str) -> String {
    let a = node(text);
    let b = node("b");
    *a.other.borrow_mut() = Some(Rc::clone(&b));
    // Krug je zatvoren: svako drži onog drugog.
    *b.other.borrow_mut() = Some(Rc::clone(&a));
    format!("{} {}", Rc::strong_count(&a), Rc::strong_count(&b))
}
