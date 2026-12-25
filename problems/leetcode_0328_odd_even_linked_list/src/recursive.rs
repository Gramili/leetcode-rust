//! Rekurzija: ostatak se vrati podeljen, a prvi čvor zameni uloge.
//! Vreme O(n), dodatna memorija O(n) za stack.

use leetcode_types::ListNode;

pub fn odd_even_list(
    // Lista je naša: čvorovi idu u rekurziju i vraćaju se iz nje.
    head: Option<Box<ListNode>>,
) -> Option<Box<ListNode>> {
    type List = Option<Box<ListNode>>;

    /// Vraća čvorove sa neparnih i sa parnih mesta date liste.
    fn split(list: List) -> (List, List) {
        let Some(mut node) = list else {
            return (None, None);
        };
        let (odd, even) = split(node.next.take());
        // Za ceo spisak je svako mesto za jedan veće nego za ostatak, pa
        // su parna mesta ostatka ovde neparna, i idu iza prvog čvora.
        node.next = even;
        (Some(node), odd)
    }

    let (mut result, even) = split(head);

    // Dođi do kraja neparnih i tu zakači parne.
    let mut end = &mut result;
    while let Some(node) = end {
        end = &mut node.next;
    }
    *end = even;
    result
}
