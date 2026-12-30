//! Isti oblik, bez rekurzije i bez naknadnih izmena: čvorovi se popišu, pa
//! se prave od poslednjeg, kad su obe veze već gotove. Vreme i dodatna
//! memorija O(n).

use leetcode_types::{NaryNode, TreeNode};
use std::cell::RefCell;
use std::rc::Rc;

#[derive(Default)]
pub struct Codec;

impl Codec {
    pub fn new() -> Self {
        Codec
    }

    pub fn encode(&self, root: Option<Rc<RefCell<NaryNode>>>) -> Option<Rc<RefCell<TreeNode>>> {
        // Popis redom „čvor, pa njegova deca“: vrednost, ima li dece i ima
        // li sledećeg brata. Mesto za 64 se uzima odmah, zbog malih stabala.
        let mut list = Vec::with_capacity(64);
        let mut stack = Vec::with_capacity(64);
        stack.extend(root.map(|root| (root, false)));
        while let Some((node, has_next)) = stack.pop() {
            let node = node.borrow();
            list.push((node.val, !node.children.is_empty(), has_next));
            let mut has_next = false;
            for child in node.children.iter().rev() {
                stack.push((Rc::clone(child), has_next));
                has_next = true;
            }
        }

        // Gotovi delovi koje još niko nije uzeo.
        let mut done = Vec::with_capacity(64);
        for (val, has_child, has_next) in list.into_iter().rev() {
            // Deca su u popisu odmah iza čvora, pa su na vrhu steka, a
            // brat je ispod njih.
            let left = if has_child { done.pop() } else { None };
            let right = if has_next { done.pop() } else { None };
            done.push(Rc::new(RefCell::new(TreeNode { val, left, right })));
        }
        done.pop()
    }

    pub fn decode(&self, root: Option<Rc<RefCell<TreeNode>>>) -> Option<Rc<RefCell<NaryNode>>> {
        let mut list = Vec::with_capacity(64);
        let mut stack = Vec::with_capacity(64);
        stack.extend(root);
        while let Some(node) = stack.pop() {
            let node = node.borrow();
            list.push((node.val, node.left.is_some(), node.right.is_some()));
            // Levo ide poslednje, da bi izašlo prvo.
            stack.extend(node.right.clone());
            stack.extend(node.left.clone());
        }

        // Svaki deo je sada spisak braće, od poslednjeg ka prvom.
        let mut done: Vec<Vec<Rc<RefCell<NaryNode>>>> = Vec::with_capacity(64);
        for (val, has_child, has_next) in list.into_iter().rev() {
            let mut children = Vec::new();
            if has_child {
                children = done.pop()?;
                children.reverse();
            }
            let node = Rc::new(RefCell::new(NaryNode { val, children }));
            match done.last_mut() {
                // Spisak njegove mlađe braće čeka na vrhu.
                Some(siblings) if has_next => siblings.push(node),
                _ => {
                    let mut siblings = Vec::with_capacity(4);
                    siblings.push(node);
                    done.push(siblings);
                }
            }
        }
        done.pop()?.pop()
    }
}
