//! Jedan silazak ka cilju podeli put na dva steka: manje i veće. Zatim se k
//! puta uzme bliži od dva vrha, a njegov stek se pomeri za jednu vrednost.
//! Vreme O(h + k); memorija O(h).

use leetcode_types::TreeNode;
use std::cell::RefCell;
use std::rc::Rc;

pub fn closest_k_values(root: Option<Rc<RefCell<TreeNode>>>, target: f64, k: i32) -> Vec<i32> {
    // Mesto za 16 čvorova: uravnoteženo stablo od 10⁴ čvorova ima 14 nivoa.
    // Vrh prvog je najveća vrednost koja nije iznad cilja, a vrh drugog
    // najmanja koja jeste.
    let (mut lower, mut upper) = (Vec::with_capacity(16), Vec::with_capacity(16));
    let mut spot = root;
    while let Some(node) = spot {
        let val = node.borrow().val;
        if f64::from(val) <= target {
            spot = node.borrow().right.clone();
            lower.push(node);
        } else {
            spot = node.borrow().left.clone();
            upper.push(node);
        }
    }

    // Udaljenost vrha; potrošena strana je beskonačno daleko.
    let away = |stack: &Vec<Rc<RefCell<TreeNode>>>| match stack.last() {
        Some(node) => (f64::from(node.borrow().val) - target).abs(),
        None => f64::INFINITY,
    };
    let (mut below, mut above) = (away(&lower), away(&upper));
    let mut answer = Vec::with_capacity(k as usize);
    for _ in 0..k {
        if below <= above {
            let Some(node) = lower.pop() else { break };
            answer.push(node.borrow().val);
            // Prethodnik: jednom levo, pa desno dok može.
            let mut spot = node.borrow().left.clone();
            while let Some(node) = spot {
                spot = node.borrow().right.clone();
                lower.push(node);
            }
            below = away(&lower);
        } else {
            let Some(node) = upper.pop() else { break };
            answer.push(node.borrow().val);
            // Sledbenik: jednom desno, pa levo dok može.
            let mut spot = node.borrow().right.clone();
            while let Some(node) = spot {
                spot = node.borrow().left.clone();
                upper.push(node);
            }
            above = away(&upper);
        }
    }
    answer
}
