//! Izmena u mestu: obrni grupu i vrati je u listu.
//! Vreme O(n), dodatna memorija O(1).

use leetcode_types::ListNode;

pub fn reverse_k_group(
    // Lista je naša: sme da se menja na mestu.
    mut head: Option<Box<ListNode>>,
    k: i32,
) -> Option<Box<ListNode>> {
    type List = Option<Box<ListNode>>;

    /// Skida najviše k čvorova i slaže ih obrnuto.
    /// Vraća grupu, ostatak liste i koliko je čvorova skinuto.
    fn reverse(mut rest: List, k: i32) -> (List, List, i32) {
        let mut group = None;
        for taken in 0..k {
            // Lista je potrošena pre nego što se grupa napunila.
            let Some(mut node) = rest else {
                return (group, None, taken);
            };
            // Svaki sledeći staje ispred prethodnih.
            rest = node.next.take();
            node.next = group;
            group = Some(node);
        }
        (group, rest, k)
    }

    // Mesto u kom počinje grupa: prvo head, a posle toga polje next
    // poslednjeg čvora prethodne grupe.
    let mut slot = &mut head;

    while slot.is_some() {
        let (group, rest, taken) = reverse(slot.take(), k);

        // Nepotpuna grupa: još jedno obrtanje je vraća u stari red.
        if taken < k {
            *slot = reverse(group, taken).0;
            break;
        }

        // Vrati grupu, pređi na njen kraj i tu zakači ostatak liste.
        *slot = group;
        for _ in 0..k {
            slot = &mut slot.as_mut().unwrap().next;
        }
        *slot = rest;
    }

    head
}
