//! Poređenje visina: u svakom čvoru je bar jedno podstablo puno, pa se ono
//! izračuna, a silazi se samo u drugo. Vreme O(log² n); memorija O(log n).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn count_nodes(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    // Broj nivoa. U potpunom stablu je skroz leva grana uvek najduža, pa
    // je dovoljno ići samo levo.
    fn levels(node: &Tree) -> u32 {
        match node {
            Some(node) => 1 + levels(&node.borrow().left),
            None => 0,
        }
    }

    fn count(node: &Tree, height: u32) -> i32 {
        let Some(node) = node else { return 0 };
        let node = node.borrow();
        // Levo podstablo počinje na istoj levoj grani, jedan nivo niže,
        // pa se njegova visina ne meri ponovo.
        let left = height - 1;
        let right = levels(&node.right);
        // Puno podstablo visine h ima 2^h - 1 čvorova. Zajedno sa ovim
        // čvorom iznad njega to je tačno 2^h, dakle jedan pomeren bit.
        if right == left {
            // Poslednji nivo je stigao i do desne strane: levo je puno.
            (1 << left) + count(&node.right, right)
        } else {
            // Desno je za nivo niže, dakle nema ništa na poslednjem: puno.
            (1 << right) + count(&node.left, left)
        }
    }

    count(&root, levels(&root))
}
