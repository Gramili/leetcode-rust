//! Gotova podstabla: postorder se čita od početka, roditelj skuplja decu.
//! Vreme O(n), dodatna memorija O(n).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::collections::HashMap;
use std::rc::Rc;

pub fn build_tree(
    // Redom: levo, pa čvor, pa desno.
    inorder: Vec<i32>,
    // Redom: levo, pa desno, pa čvor.
    postorder: Vec<i32>,
) -> Option<Rc<RefCell<TreeNode>>> {
    /// Gotovo podstablo koje još nema roditelja.
    struct Ready {
        // Prvo mesto koje zauzima u inorderu, i prvo mesto iza njega.
        start: usize,
        end: usize,
        node: Rc<RefCell<TreeNode>>,
    }

    let mut places = HashMap::with_capacity(inorder.len());
    for (place, &val) in inorder.iter().enumerate() {
        places.insert(val, place);
    }
    let mut stack: Vec<Ready> = Vec::new();

    for val in postorder {
        let place = places[&val];
        // Dok nema dece, čvor u inorderu zauzima samo svoje mesto.
        let (mut start, mut end) = (place, place + 1);
        let mut node = TreeNode::new(val);

        // Desno dete je završeno poslednje, pa je na vrhu. Prepoznaje se
        // po tome što u inorderu počinje odmah iza čvora.
        if stack.last().is_some_and(|top| top.start == place + 1) {
            let right = stack.pop()?;
            end = right.end;
            node.right = Some(right.node);
        }
        // Levo dete je ispod njega, i završava se tačno ispred čvora.
        if stack.last().is_some_and(|top| top.end == place) {
            let left = stack.pop()?;
            start = left.start;
            node.left = Some(left.node);
        }

        let node = Rc::new(RefCell::new(node));
        stack.push(Ready { start, end, node });
    }

    // Koren je poslednji u postorderu i pokupio je sve ostale.
    stack.pop().map(|ready| ready.node)
}
