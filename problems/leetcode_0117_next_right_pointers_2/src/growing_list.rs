//! Prolaz kroz povezan nivo, a deca se redom kače na kraj nove liste.
//! Vreme O(n), dodatna memorija O(1).

use leetcode_types::Node;
use std::cell::RefCell;
use std::rc::Rc;

pub fn connect(root: Option<Rc<RefCell<Node>>>) -> Option<Rc<RefCell<Node>>> {
    let mut current = root.clone();

    // Jedan krug je jedan nivo, i current je tada njegov prvi čvor.
    while current.is_some() {
        // Lista nivoa ispod: na početku prazna, bez prvog i poslednjeg.
        let (mut first, mut last) = (None, None::<Rc<RefCell<Node>>>);

        while let Some(node) = current {
            let node = node.borrow();
            // Deca ovog čvora su komad liste, od head do tail.
            let piece = match (&node.left, &node.right) {
                (Some(left), Some(right)) => {
                    left.borrow_mut().next = Some(right.clone());
                    Some((left, right))
                }
                // Jedino dete je i početak i kraj komada.
                (Some(only), None) | (None, Some(only)) => Some((only, only)),
                (None, None) => None,
            };
            if let Some((head, tail)) = piece {
                let head = Some(head.clone());
                match last.replace(tail.clone()) {
                    // Dotadašnji kraj pokazuje na komad, ma čiji on bio.
                    Some(end) => end.borrow_mut().next = head,
                    // Prvi komad na koji se naiđe počinje nivo.
                    None => first = head,
                }
            }
            // Gornji nivo je povezan još u prošlom krugu.
            current = node.next.clone();
        }
        current = first;
    }
    root
}
