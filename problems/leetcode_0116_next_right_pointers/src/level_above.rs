//! Povezan nivo služi kao lista iz koje se povezuje nivo ispod njega.
//! Vreme O(n), dodatna memorija O(1).

use leetcode_types::Node;
use std::cell::RefCell;
use std::rc::Rc;

pub fn connect(root: Option<Rc<RefCell<Node>>>) -> Option<Rc<RefCell<Node>>> {
    // Prvi čvor nivoa koji je već povezan. Nivo 0 ima samo koren.
    let mut first = root.clone();

    while let Some(start) = first {
        // Sledeći nivo počinje levim detetom. Ako ga nema, ovo su
        // listovi, i ispod njih nema šta da se povezuje.
        first = start.borrow().left.clone();
        if first.is_none() {
            break;
        }
        // Prolaz kroz gornji nivo, samo preko veza next.
        let mut current = Some(start);
        while let Some(node) = current {
            let node = node.borrow();
            if let (Some(left), Some(right)) = (&node.left, &node.right) {
                // Braća: levo dete pokazuje na desno.
                left.borrow_mut().next = Some(right.clone());
                // Rođaci: preko suseda roditelja, ako on postoji.
                if let Some(neighbour) = &node.next {
                    right.borrow_mut().next = neighbour.borrow().left.clone();
                }
            }
            current = node.next.clone();
        }
    }
    root
}
