//! Rekurzija: reši prvu grupu, a ostatak liste prepusti sebi.
//! Vreme O(n), dodatna memorija O(n) za stek.

use leetcode_types::ListNode;

pub fn delete_duplicates(
    // Lista je naša: čvorovi idu u rekurziju i vraćaju se iz nje.
    head: Option<Box<ListNode>>,
) -> Option<Box<ListNode>> {
    type List = Option<Box<ListNode>>;

    fn go(list: List) -> List {
        // Prazna lista: nema šta da se briše.
        let mut node = list?;
        let mut rest = node.next.take();

        // Preskoči sve čvorove sa istom vrednošću i zapamti da ih je bilo.
        let mut repeated = false;
        while let Some(copy) = rest.take_if(|next| next.val == node.val) {
            rest = copy.next;
            repeated = true;
        }

        // rest sada počinje drugom vrednošću, pa je to isti, manji zadatak.
        let rest = go(rest);
        if repeated {
            // Ni prvi čvor grupe ne ostaje.
            return rest;
        }
        node.next = rest;
        Some(node)
    }

    go(head)
}
