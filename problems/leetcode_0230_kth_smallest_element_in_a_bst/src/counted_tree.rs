//! Stablo koje pamti veličine: broj čvorova levo kaže na koju stranu ići.
//! Priprema O(n), a svako pitanje posle nje O(h); memorija O(n).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn kth_smallest(root: Option<Rc<RefCell<TreeNode>>>, k: i32) -> i32 {
    // Zadati TreeNode nema polje za veličinu i ne može da se proširi, pa
    // se pravi sopstveno stablo istog oblika.
    struct Counted {
        val: i32,
        size: i32,
        left: Option<Box<Counted>>,
        right: Option<Box<Counted>>,
    }

    fn size(node: &Option<Box<Counted>>) -> i32 {
        node.as_ref().map_or(0, |node| node.size)
    }

    // Prvo deca, pa roditelj: njegova veličina se računa iz njihovih.
    fn counted(node: &Option<Rc<RefCell<TreeNode>>>) -> Option<Box<Counted>> {
        let node = node.as_ref()?.borrow();
        let (left, right) = (counted(&node.left), counted(&node.right));
        Some(Box::new(Counted {
            val: node.val,
            size: size(&left) + 1 + size(&right),
            left,
            right,
        }))
    }

    let tree = counted(&root);
    let (mut spot, mut k) = (&tree, k);
    while let Some(node) = spot {
        // Redni broj ovog čvora u njegovom podstablu.
        let rank = size(&node.left) + 1;
        if k == rank {
            return node.val;
        }
        if k < rank {
            spot = &node.left;
        } else {
            // Preskače se sve levo i ovaj čvor, a da niko nije posećen.
            k -= rank;
            spot = &node.right;
        }
    }
    unreachable!("k je od 1 do broja čvorova")
}
