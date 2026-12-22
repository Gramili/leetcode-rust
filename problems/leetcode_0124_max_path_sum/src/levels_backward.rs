//! Bez rekurzije: čvorovi se poređaju po nivoima, pa se obrađuju otpozadi,
//! jer je tada svako dete gotovo pre svog roditelja.
//! Vreme O(n), dodatna memorija O(n).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn max_path_sum(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    // Za svaki čvor: vrednost i mesta dece u istom nizu (0 je „nema“,
    // jer na mestu 0 je koren, a on nije ničije dete).
    let mut nodes: Vec<(i32, usize, usize)> = Vec::new();
    let mut queue = Vec::from_iter(root);
    let mut next = 0;
    while next < queue.len() {
        let node = queue[next].clone();
        let node = node.borrow();
        let mut child = |spot: &Option<Rc<RefCell<TreeNode>>>| match spot {
            Some(kid) => {
                queue.push(kid.clone());
                queue.len() - 1
            }
            None => 0,
        };
        let (left, right) = (child(&node.left), child(&node.right));
        nodes.push((node.val, left, right));
        next += 1;
    }
    // Veze više nisu potrebne; brojevi su u nodes.
    drop(queue);

    // gains[i]: najveći zbir puta naniže iz čvora i. Mesto 0 se čita i za
    // prazno dete, pa se tamo privremeno drži nula.
    let mut gains = vec![0; nodes.len()];
    let mut best = i32::MIN;
    for (i, &(val, left, right)) in nodes.iter().enumerate().rev() {
        let (l, r) = (gains[left].max(0), gains[right].max(0));
        best = best.max(val + l + r);
        gains[i] = val + l.max(r);
    }
    best
}
