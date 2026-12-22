//! Leva grana se prvo prepiše u niz, odozgo nadole. Zatim se parovi
//! (roditelj, dete) obrnu odozdo naviše, bez rekurzije.
//! Vreme O(n), dodatna memorija O(h) za niz.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn upside_down_binary_tree(
    root: Option<Rc<RefCell<TreeNode>>>,
) -> Option<Rc<RefCell<TreeNode>>> {
    // Prvi prolaz: čvorovi leve grane, a veze naniže se odmah skidaju.
    let mut spine = Vec::new();
    let mut at = root;
    while let Some(node) = at {
        at = node.borrow_mut().left.take();
        spine.push(node);
    }
    // Drugi prolaz, odozdo naviše: svako dete dobija roditeljevog desnog
    // sina levo, a samog roditelja desno. Odozgo ne bi išlo, jer bi dete
    // izgubilo svog desnog sina pre nego što ga preda svom detetu.
    for pair in spine.windows(2).rev() {
        let (parent, child) = (&pair[0], &pair[1]);
        let mut open = child.borrow_mut();
        open.left = parent.borrow_mut().right.take();
        open.right = Some(Rc::clone(parent));
    }
    // Dno leve grane je novi koren.
    spine.pop()
}
