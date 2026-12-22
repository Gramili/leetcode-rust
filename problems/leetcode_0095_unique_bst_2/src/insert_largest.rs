//! Dodavanje najvećeg: nov broj može da stane samo duž desne ivice.
//! Vreme O(n · Cₙ), memorija O(n · Cₙ). Svako stablo ima svoje čvorove.

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn generate_trees(n: i32) -> Vec<Option<Rc<RefCell<TreeNode>>>> {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    /// Nova kopija celog stabla, čvor po čvor.
    fn copy(tree: &Tree) -> Tree {
        let node = tree.as_ref()?.borrow();
        Some(Rc::new(RefCell::new(TreeNode {
            val: node.val,
            left: copy(&node.left),
            right: copy(&node.right),
        })))
    }

    // Čvor sa najvećim brojem. Desno od njega nikad nema ničega.
    let top = |val: i32, left: Tree| {
        let right = None;
        Some(Rc::new(RefCell::new(TreeNode { val, left, right })))
    };

    // Bez brojeva postoji jedno stablo, prazno.
    let mut trees: Vec<Tree> = vec![None];
    for largest in 1..=n {
        let mut next = Vec::new();
        for tree in &trees {
            // Najveći kao koren: celo staro stablo je levo od njega.
            next.push(top(largest, copy(tree)));

            // Dužina desne ivice: od korena stalno desno, do kraja.
            let mut edge = 0;
            let mut at = tree.clone();
            while let Some(node) = at {
                edge += 1;
                at = node.borrow().right.clone();
            }

            // Najveći ispod čvora na dubini depth, uvek kao desno dete.
            for depth in 1..=edge {
                let fresh = copy(tree);
                let mut parent = fresh.clone();
                for _ in 1..depth {
                    parent = parent.and_then(|p| p.borrow().right.clone());
                }
                if let Some(parent) = parent {
                    // Ono što je tu visilo manje je od najvećeg, pa
                    // prelazi levo od njega. take ga skida bez kopiranja.
                    let below = parent.borrow_mut().right.take();
                    parent.borrow_mut().right = top(largest, below);
                }
                next.push(fresh);
            }
        }
        trees = next;
    }
    trees
}
