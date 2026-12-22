//! Morisove niti: put nazad je upisan u samo stablo, pa iterator pamti
//! jedan čvor. Ceo obilazak O(n); memorija O(1).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub struct BSTIterator {
    // Čvor od kog obilazak nastavlja. Sve ostalo piše u stablu.
    current: Option<Rc<RefCell<TreeNode>>>,
}

impl BSTIterator {
    pub fn new(root: Option<Rc<RefCell<TreeNode>>>) -> Self {
        BSTIterator { current: root }
    }

    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.
    #[allow(clippy::should_implement_trait)]
    pub fn next(&mut self) -> i32 {
        loop {
            let node = self.current.take().expect("ima još vrednosti");
            let left = node.borrow().left.clone();
            if let Some(left) = left {
                // Prethodnik: najdesniji čvor levog podstabla. Staje se i
                // na niti, inače bi petlja krenula ukrug.
                let mut last = left.clone();
                loop {
                    let next = last.borrow().right.clone();
                    match next {
                        Some(to) if !Rc::ptr_eq(&to, &node) => last = to,
                        _ => break,
                    }
                }
                if last.borrow().right.is_none() {
                    // Prvi dolazak: ostavi nit ka ovom čvoru i siđi levo.
                    last.borrow_mut().right = Some(node);
                    self.current = Some(left);
                    continue;
                }
                // Drugi dolazak: levo je sve vraćeno, nit više ne treba.
                last.borrow_mut().right = None;
            }
            // Desno je dete, nit ka čvoru koji čeka, ili kraj.
            let node = node.borrow();
            self.current = node.right.clone();
            return node.val;
        }
    }

    pub fn has_next(&self) -> bool {
        self.current.is_some()
    }
}

// Ako pozivalac odustane na pola, u stablu su ostale niti, a sa njima i
// krug. Zato se obilazak ovde dovrši: svaka nit se usput obriše.
impl Drop for BSTIterator {
    fn drop(&mut self) {
        while self.has_next() {
            self.next();
        }
    }
}
