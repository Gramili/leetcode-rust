//! Jedan rez: nađi gde počinje poslednjih k čvorova, otkači ih i stavi ih
//! ispred ostalih. Vreme O(n), dodatna memorija O(1). Izabrano rešenje.

use leetcode_types::ListNode;

pub fn rotate_right(
    // Lista je naša: sme da se menja na mestu.
    mut head: Option<Box<ListNode>>,
    k: i32,
) -> Option<Box<ListNode>> {
    // Prvi prolaz samo čita, pa je dovoljna obična referenca.
    let mut length = 0;
    let mut current = &head;
    while let Some(node) = current {
        length += 1;
        current = &node.next;
    }

    // Prazna lista se vraća odmah, jer deljenje nulom prekida program.
    if length == 0 {
        return head;
    }
    let shift = k % length;

    // Ceo broj krugova: lista je već tačna, i ništa se ne dira.
    if shift == 0 {
        return head;
    }

    // Dođi do mesta reza. cut nije čvor, nego mesto: polje next čvora koji
    // će biti poslednji. Ispred njega ostaje length - shift čvorova.
    let mut cut = &mut head;
    for _ in 0..length - shift {
        cut = &mut cut.as_mut().unwrap().next;
    }

    // Rez: u mestu ostaje None, pa je prvi deo time već pravilno završen.
    let mut tail = cut.take();

    // Dođi do kraja otkačenog dela i tu zakači stari početak.
    let mut end = &mut tail;
    while let Some(node) = end {
        end = &mut node.next;
    }
    *end = head;
    tail
}
