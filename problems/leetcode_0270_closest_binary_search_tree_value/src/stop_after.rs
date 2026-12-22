//! Obilazak po redu, od najmanje vrednosti, do prve koja nije manja od
//! cilja. Odgovor je ona ili ona neposredno pre nje.
//! Vreme O(h + k), gde je k broj vrednosti manjih od cilja; memorija O(h).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn closest_value(root: Option<Rc<RefCell<TreeNode>>>, target: f64) -> i32 {
    let mut stack = Vec::new();
    let mut spot = root;
    // Poslednja vrednost manja od cilja, ako je bilo ijedne.
    let mut below = None;
    loop {
        // Levo dok može: tu su manje vrednosti, i one idu prve.
        while let Some(node) = spot {
            spot = node.borrow().left.clone();
            stack.push(node);
        }
        let Some(node) = stack.pop() else {
            // Sve su manje od cilja, pa je najbliža poslednja viđena.
            return below.expect("stablo ima bar jedan čvor");
        };
        let val = node.borrow().val;
        if f64::from(val) >= target {
            // Sve posle ove su još veće, dakle još dalje.
            let after = f64::from(val) - target;
            return match below {
                Some(b) if target - f64::from(b) <= after => b,
                _ => val,
            };
        }
        below = Some(val);
        spot = node.borrow().right.clone();
    }
}
