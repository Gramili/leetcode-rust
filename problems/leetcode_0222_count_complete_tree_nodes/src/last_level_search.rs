//! Binarna pretraga po mestima poslednjeg nivoa: popunjena su sleva, a
//! bitovi broja mesta su put do njega. Vreme O(log² n); memorija O(log n).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn count_nodes(root: Option<Rc<RefCell<TreeNode>>>) -> i32 {
    type Tree = Option<Rc<RefCell<TreeNode>>>;

    // Koliko koraka ima od čvora do poslednjeg nivoa, skroz levo.
    fn steps_down(node: &Rc<RefCell<TreeNode>>) -> u32 {
        match &node.borrow().left {
            Some(left) => 1 + steps_down(left),
            None => 0,
        }
    }

    // Da li je mesto popunjeno. Bitovi se čitaju od najvišeg ka najnižem.
    fn is_filled(node: &Tree, place: i32, steps: u32) -> bool {
        let Some(node) = node else { return false };
        if steps == 0 {
            return true;
        }
        let node = node.borrow();
        // Nula vodi levo, a jedinica desno.
        let goes_right = (place >> (steps - 1)) & 1 == 1;
        let next = if goes_right { &node.right } else { &node.left };
        is_filled(next, place, steps - 1)
    }

    let Some(top) = &root else { return 0 };
    let steps = steps_down(top);
    // Sva mesta pre low su popunjena, a sva od high nadalje prazna. Mesto
    // 0 sigurno postoji, jer je do njega došlo merenje dubine.
    let (mut low, mut high) = (1, 1 << steps);
    while low < high {
        let middle = (low + high) / 2;
        if is_filled(&root, middle, steps) {
            low = middle + 1;
        } else {
            high = middle;
        }
    }
    // Iznad poslednjeg nivoa je puno stablo od 2^steps - 1 čvorova.
    (1 << steps) - 1 + low
}
