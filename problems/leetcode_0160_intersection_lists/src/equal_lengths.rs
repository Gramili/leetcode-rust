//! Prvo se izbroje dužine. Duža lista se skrati spreda za razliku, pa
//! obe imaju isto čvorova do kraja, a time i do preseka. Zatim oba
//! pokazivača idu zajedno. Vreme O(m + n), dodatna memorija O(1).

use leetcode_types::CycleList;
use std::rc::Rc;

pub fn get_intersection_node(head_a: CycleList, head_b: CycleList) -> CycleList {
    // Jedan korak: čvor iza ovoga, ili None na kraju liste.
    fn step(at: &CycleList) -> CycleList {
        at.as_ref().and_then(|node| node.borrow().next.clone())
    }
    fn length(head: &CycleList) -> usize {
        let (mut count, mut at) = (0, head.clone());
        while at.is_some() {
            count += 1;
            at = step(&at);
        }
        count
    }

    let (len_a, len_b) = (length(&head_a), length(&head_b));
    let (mut a, mut b) = (head_a, head_b);
    // Duža lista odmakne za razliku: do kraja je sada obema isto.
    for _ in len_b..len_a {
        a = step(&a);
    }
    for _ in len_a..len_b {
        b = step(&b);
    }
    // Zajedno korak po korak; presek je prvi čvor gde su isti.
    loop {
        match (a, b) {
            (Some(x), Some(y)) if !Rc::ptr_eq(&x, &y) => {
                a = x.borrow().next.clone();
                b = y.borrow().next.clone();
            }
            // Isti čvor, ili oba na kraju bez preseka.
            (found, _) => return found,
        }
    }
}
