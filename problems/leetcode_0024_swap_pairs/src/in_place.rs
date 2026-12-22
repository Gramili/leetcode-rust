//! Izmena u mestu: kroz listu ide mesto u kom stoji par, i tu se okreće.
//! Vreme O(n), dodatna memorija O(1).

use leetcode_types::ListNode;

pub fn swap_pairs(
    // Lista je naša: sme da se menja na mestu.
    mut head: Option<Box<ListNode>>,
) -> Option<Box<ListNode>> {
    // Mesto u kom stoji prvi čvor para: prvo head, a posle toga polje
    // next poslednjeg sređenog čvora.
    let mut slot = &mut head;

    // Izvadi prvi čvor para. Mesto je dotle prazno.
    while let Some(mut first) = slot.take() {
        let Some(mut second) = first.next.take() else {
            // Nema para: vrati čvor tamo gde je bio, i to je kraj.
            *slot = Some(first);
            break;
        };

        // Prvi preuzima ostatak liste, a drugi dobija prvog iza sebe.
        first.next = second.next.take();
        second.next = Some(first);

        // Par se vraća na svoje mesto, okrenut.
        let second = slot.insert(second);

        // Sledeći par stoji iza čvora koji je sada drugi po redu.
        slot = &mut second.next.as_mut().unwrap().next;
    }

    head
}
