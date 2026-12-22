//! Čuvar na početku: čvor po čvor prelazi iza čuvara, samo ako je jedini.
//! Vreme O(n), dodatna memorija O(1).

use leetcode_types::ListNode;

pub fn delete_duplicates(
    // Lista je naša: sme da se rastavi na čvorove.
    mut head: Option<Box<ListNode>>,
) -> Option<Box<ListNode>> {
    // Čuvar stoji ispred rezultata, pa poslednji čvor uvek postoji, čak i
    // dok je rezultat prazan. Njegova vrednost se nikad ne čita.
    let mut guard = ListNode::new(0);
    let mut last = &mut guard;

    while let Some(mut node) = head {
        // Odvoji prvi čvor od ostatka.
        head = node.next.take();

        // Potroši celu njegovu grupu.
        let mut repeated = false;
        while let Some(copy) = head.take_if(|next| next.val == node.val) {
            head = copy.next;
            repeated = true;
        }

        // Samo čvor bez para ide u rezultat, i postaje novi poslednji.
        if !repeated {
            last = last.next.insert(node);
        }
    }

    // Rezultat je sve iza čuvara.
    guard.next
}
