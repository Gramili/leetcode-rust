//! Obilazak sa stekom, koji pamti jedan put i koliko je od njega ostalo
//! zajedničko sa prvim nađenim. Vreme O(n), memorija O(h), bez rekurzije.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn lowest_common_ancestor(
    root: Option<Rc<RefCell<TreeNode>>>,
    p: Option<Rc<RefCell<TreeNode>>>,
    q: Option<Rc<RefCell<TreeNode>>>,
) -> Option<Rc<RefCell<TreeNode>>> {
    let (p, q) = (p?.borrow().val, q?.borrow().val);
    // Čvorovi od korena do tekućeg.
    let mut path: Vec<Rc<RefCell<TreeNode>>> = Vec::new();
    // Desna deca koja čekaju, i uz svako broj njegovih predaka.
    let mut waiting: Vec<(Rc<RefCell<TreeNode>>, usize)> = Vec::new();
    // Koliko članova puta su preci prvog nađenog. None: još nije nađen.
    let mut shared: Option<usize> = None;

    let mut node = root?;
    loop {
        let val = node.borrow().val;
        let (left, right) = (node.borrow().left.clone(), node.borrow().right.clone());
        path.push(node);
        if val == p || val == q {
            match shared {
                // Drugi je nađen: poslednji zajednički je odgovor.
                Some(count) => return Some(path.swap_remove(count - 1)),
                // Prvi je nađen: zasad je zajednički ceo put, i on sam.
                None => shared = Some(path.len()),
            }
        }
        node = match (left, right) {
            // Levo odmah, a desno, ako ga ima, čeka svoj red.
            (Some(left), right) => {
                waiting.extend(right.map(|right| (right, path.len())));
                left
            }
            (None, Some(right)) => right,
            // Grana je gotova. Put se skrati na pretke sledećeg čvora.
            (None, None) => {
                let (next, depth) = waiting.pop()?;
                path.truncate(depth);
                // Skinuto više nije zajedničko, i nikad se ne vraća.
                shared = shared.map(|count| count.min(depth));
                next
            }
        };
    }
}
