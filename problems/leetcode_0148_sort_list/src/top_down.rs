//! Spajanje odozgo: rekurzija uzima prvih n čvorova kao dve polovine,
//! uredi svaku, pa ih spoji. Vreme O(n log n), memorija O(log n) na steku.

use leetcode_types::ListNode;

pub fn sort_list(head: Option<Box<ListNode>>) -> Option<Box<ListNode>> {
    type List = Option<Box<ListNode>>;

    /// Dve uređene liste u jednu, od istih čvorova.
    fn merge(mut a: List, mut b: List) -> List {
        let mut head = None;
        let mut tail = &mut head;
        // Dok obe imaju čvorova, porede se samo dva početka.
        while let (Some(x), Some(y)) = (&a, &b) {
            let from_a = x.val <= y.val;
            // Manji početak se otkači i ide na kraj rezultata. Kod
            // jednakih ide onaj iz a, pa redosled jednakih ostaje.
            let side = if from_a { &mut a } else { &mut b };
            let mut node = side.take().unwrap();
            *side = node.next.take();
            tail = &mut tail.insert(node).next;
        }
        // Ostatak one koja nije prazna je već uređen i ide ceo.
        *tail = a.or(b);
        head
    }

    /// Skine prvih `count` čvorova sa početka `rest` i vrati ih uređene.
    fn sort(rest: &mut List, count: usize) -> List {
        if count == 1 {
            // Jedan čvor je već uređen: samo se otkači.
            let mut node = rest.take().unwrap();
            *rest = node.next.take();
            return Some(node);
        }
        // Leva polovina se skine prva, pa desna nastavlja tamo gde je
        // leva stala. Seći ne treba: lista se troši redom sa početka.
        let left = sort(rest, count / 2);
        let right = sort(rest, count - count / 2);
        merge(left, right)
    }

    // Dužina se broji jednom; dalje se polovi samo broj.
    let mut length = 0;
    let mut node = head.as_deref();
    while let Some(current) = node {
        length += 1;
        node = current.next.as_deref();
    }
    if length == 0 {
        return None;
    }
    let mut rest = head;
    sort(&mut rest, length)
}
