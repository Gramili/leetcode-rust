//! Spori i brzi pokazivač na stalnom razmaku n. Brzi ide po kopiji liste.
//! Vreme O(L), dodatna memorija O(L) zbog kopije.

use leetcode_types::ListNode;

pub fn remove_nth_from_end(
    // Lista je naša: sme da se menja na mestu.
    mut head: Option<Box<ListNode>>,
    n: i32,
) -> Option<Box<ListNode>> {
    // Spori će menjati listu, pa niko drugi ne sme da gleda u nju.
    // Zato brzi dobija svoju kopiju.
    let copy = head.clone();

    // Brzi kreće prvi i odmiče n čvorova.
    let mut fast = &copy;
    for _ in 0..n {
        fast = &fast.as_ref().unwrap().next;
    }

    // Dalje idu zajedno, pa razmak ostaje n. Kad brzi stigne do kraja,
    // spori je tačno na mestu čvora koji treba ukloniti.
    let mut slow = &mut head;
    while let Some(node) = fast {
        fast = &node.next;
        slow = &mut slow.as_mut().unwrap().next;
    }

    // Na mesto uklonjenog čvora dolazi ostatak liste iza njega.
    *slow = slow.take().and_then(|node| node.next);
    head
}
