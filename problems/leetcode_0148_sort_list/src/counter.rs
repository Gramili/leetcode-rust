//! Binarni brojač: čvorovi ulaze jedan po jedan, a jednako duge uređene
//! liste se spajaju kao prenos pri sabiranju jedinice.
//! Vreme O(n log n), dodatna memorija O(1): 64 mesta za bilo koje n.
//! Ovo je izabrano rešenje.

use leetcode_types::ListNode;

pub fn sort_list(head: Option<Box<ListNode>>) -> Option<Box<ListNode>> {
    type List = Option<Box<ListNode>>;

    /// Dve uređene liste u jednu; jednaki iz `a` idu prvi.
    fn merge(mut a: List, mut b: List) -> List {
        let mut head = None;
        let mut tail = &mut head;
        // Dok obe imaju čvorova, porede se samo dva početka.
        while let (Some(x), Some(y)) = (&a, &b) {
            let from_a = x.val <= y.val;
            let side = if from_a { &mut a } else { &mut b };
            let mut node = side.take().unwrap();
            *side = node.next.take();
            tail = &mut tail.insert(node).next;
        }
        *tail = a.or(b);
        head
    }

    // Na mestu i je uređena lista od tačno 2^i čvorova, ili ništa.
    // Popunjena mesta su jedinice u binarnom zapisu broja viđenih čvorova.
    const EMPTY: List = None;
    let mut ranks = [EMPTY; 64];
    // Koliko je mesta ikad bilo zauzeto, da se na kraju ne gleda svih 64.
    let mut used = 0;
    let mut rest = head;
    while let Some(mut node) = rest {
        rest = node.next.take();
        let mut carry = Some(node);
        // Kao sabiranje jedinice: dok je mesto zauzeto, dve liste iste
        // dužine se spoje u duplo dužu i prenose se jedno mesto više.
        let mut rank = 0;
        while let Some(older) = ranks[rank].take() {
            carry = merge(Some(older), carry);
            rank += 1;
        }
        ranks[rank] = carry;
        used = used.max(rank + 1);
    }

    // Na kraju se spoje sve koje su ostale, od kraćih ka dužim. Duža je
    // starija, pa ide kao prva, da redosled jednakih ostane.
    let mut sorted = None;
    for slot in &mut ranks[..used] {
        sorted = merge(slot.take(), sorted);
    }
    sorted
}
