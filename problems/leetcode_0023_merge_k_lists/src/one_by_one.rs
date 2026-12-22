//! Dodaj listu po listu na dosadašnji rezultat.
//! Vreme O(k · n), dodatna memorija O(1), gde je n ukupan broj čvorova.

use leetcode_types::ListNode;

pub fn merge_k_lists(
    // Liste su naše: svaka se troši čim dođe na red.
    lists: Vec<Option<Box<ListNode>>>,
) -> Option<Box<ListNode>> {
    type List = Option<Box<ListNode>>;

    /// Spaja dve uređene liste, kao u zadatku 21: hoda po jednoj, a kad
    /// druga ima manji broj, ostaci menjaju mesta.
    fn merge(mut a: List, mut b: List) -> List {
        let mut slot = &mut a;
        while let Some(other) = &b {
            while slot.as_ref().is_some_and(|node| node.val <= other.val) {
                slot = &mut slot.as_mut().unwrap().next;
            }
            std::mem::swap(slot, &mut b);
        }
        a
    }

    // Rezultat raste, pa svako sledeće spajanje prelazi sve dužu listu.
    let mut result = None;
    for list in lists {
        result = merge(result, list);
    }
    result
}
