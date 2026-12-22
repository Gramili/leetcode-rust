//! Petlja: skidaj čvor po čvor i stavljaj ga ispred već skinutih.
//! Vreme O(n), dodatna memorija O(1). Ovo je izabrano rešenje.

use leetcode_types::ListNode;

pub fn reverse_list(
    // Lista je naša: čvorovi prelaze iz nje u novu, jedan po jedan.
    head: Option<Box<ListNode>>,
) -> Option<Box<ListNode>> {
    let mut rest = head; // još nije obrnuto
    let mut reversed = None; // već obrnuto

    // Čvor izlazi iz rest zajedno sa svime što je iza njega.
    while let Some(mut node) = rest {
        // Ostatak se vraća u rest, a čvor ostaje sam.
        rest = node.next.take();
        // Strelica se okreće ka čvoru koji je pre bio ispred.
        node.next = reversed;
        // Čvor je novi početak obrnutog dela.
        reversed = Some(node);
    }
    reversed
}
