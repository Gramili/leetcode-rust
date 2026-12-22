//! Tri obrtanja: cela lista, pa prvih k čvorova, pa ostali.
//! Vreme O(n), dodatna memorija O(1), gde je n dužina liste.

use leetcode_types::ListNode;

pub fn rotate_right(
    // Lista je naša: sme da se menja na mestu.
    head: Option<Box<ListNode>>,
    k: i32,
) -> Option<Box<ListNode>> {
    type List = Option<Box<ListNode>>;

    /// Skida najviše `count` čvorova sa početka liste `from` i stavlja ih,
    /// jedan po jedan, ispred nove liste. Time im se redosled obrće.
    /// Vraća novu listu, ostatak stare i broj premeštenih.
    fn reverse(mut from: List, count: i32) -> (List, List, i32) {
        let mut onto = None;
        let mut moved = 0;
        while moved < count {
            let Some(mut node) = from else { break };
            from = node.next.take();
            node.next = onto;
            onto = Some(node);
            moved += 1;
        }
        (onto, from, moved)
    }

    // Prvo obrtanje usput izbroji čvorove, pa poseban prolaz ne treba.
    let (reversed, _, length) = reverse(head, i32::MAX);
    if length == 0 {
        return None;
    }
    let shift = k % length;

    // U obrnutoj listi su prvih shift čvorova baš oni koji idu napred, ali
    // naopako. Drugo obrtanje ih ispravi, a treće isto uradi sa ostalima.
    let (mut front, back, _) = reverse(reversed, shift);
    let (back, _, _) = reverse(back, length);

    // Oba dela su sada u dobrom redosledu. Ostatak se kači na kraj prvog
    // dela, a do kraja liste se stiže samo hodom.
    let mut slot = &mut front;
    while let Some(node) = slot {
        slot = &mut node.next;
    }
    *slot = back;
    front
}
