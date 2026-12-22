//! Spajanje odozdo: prolaz po prolaz se spajaju susedni delovi dužine
//! 1, 2, 4... Vreme O(n log n), dodatna memorija O(1).

use leetcode_types::ListNode;

pub fn sort_list(mut head: Option<Box<ListNode>>) -> Option<Box<ListNode>> {
    type List = Option<Box<ListNode>>;

    /// Odseče prvih `count` čvorova sa početka `rest` i vrati ih.
    fn cut(rest: &mut List, count: usize) -> List {
        let mut slot = &mut *rest;
        for _ in 0..count {
            if slot.is_none() {
                break;
            }
            slot = &mut slot.as_mut().unwrap().next;
        }
        let after = slot.take();
        std::mem::replace(rest, after)
    }

    /// Spoji dve uređene liste na mesto `tail` i vrati mesto iza
    /// poslednjeg čvora, gde ide sledeći spojeni par.
    fn merge(mut tail: &mut List, mut a: List, mut b: List) -> &mut List {
        // Dok obe imaju čvorova, porede se samo dva početka.
        while let (Some(x), Some(y)) = (&a, &b) {
            let from_a = x.val <= y.val;
            let side = if from_a { &mut a } else { &mut b };
            let mut node = side.take().unwrap();
            *side = node.next.take();
            tail = &mut tail.insert(node).next;
        }
        // Ostatak se prikači ceo, ali kraj mu treba naći za sledeći par.
        *tail = a.or(b);
        while tail.is_some() {
            tail = &mut tail.as_mut().unwrap().next;
        }
        tail
    }

    let mut length = 0;
    let mut node = head.as_deref();
    while let Some(current) = node {
        length += 1;
        node = current.next.as_deref();
    }

    // Posle prolaza sa širinom `width` lista se sastoji od uređenih
    // delova dužine 2 · width. Kad je širina bar n, deo je jedan.
    let mut width = 1;
    while width < length {
        let mut rest = head.take();
        let mut tail = &mut head;
        while rest.is_some() {
            let left = cut(&mut rest, width);
            let right = cut(&mut rest, width);
            tail = merge(tail, left, right);
        }
        width *= 2;
    }
    head
}
