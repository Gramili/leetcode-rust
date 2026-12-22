//! Rekurzija: ostatak se vrati kao par lista, a čvor ide ispred jedne.
//! Vreme O(n), dodatna memorija O(n) za stek.

use leetcode_types::ListNode;

pub fn partition(
    // Lista je naša: čvorovi idu u rekurziju i vraćaju se iz nje.
    head: Option<Box<ListNode>>,
    x: i32,
) -> Option<Box<ListNode>> {
    type List = Option<Box<ListNode>>;

    /// Vraća listu malih čvorova, a velike ostavlja u large.
    fn go(list: List, x: i32, large: &mut List) -> List {
        // Iza kraja ulaza nema malih čvorova, a velikih još nema.
        let mut node = list?;

        // Posle ovoga je ostatak već podeljen u dve liste.
        let small = go(node.next.take(), x, large);

        if node.val < x {
            // Čvor je stajao ispred svih iz ostatka, pa ide na početak.
            node.next = small;
            Some(node)
        } else {
            // Isto važi i za drugu listu.
            node.next = large.take();
            *large = Some(node);
            small
        }
    }

    let mut large = None;
    let mut result = go(head, x, &mut large);

    // Dođi do kraja malih i tu zakači velike.
    let mut end = &mut result;
    while let Some(node) = end {
        end = &mut node.next;
    }
    *end = large;
    result
}
