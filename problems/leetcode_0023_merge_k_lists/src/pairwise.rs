//! Podeli pa vladaj: liste se spajaju u parovima, kao na turniru.
//! Vreme O(n log k), dodatna memorija O(1), gde je n ukupan broj čvorova.

use leetcode_types::ListNode;

pub fn merge_k_lists(
    // Niz je naš, pa međurezultati mogu da stoje u njemu.
    mut lists: Vec<Option<Box<ListNode>>>,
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

    // gap je razmak između dve liste koje se spajaju: 1, pa 2, pa 4...
    // Posle svakog kruga ostaje upola manje lista.
    let mut gap = 1;
    while gap < lists.len() {
        // Lista bez para na kraju se preskače i čeka sledeći krug.
        for i in (0..lists.len() - gap).step_by(2 * gap) {
            let (left, right) = (lists[i].take(), lists[i + gap].take());
            lists[i] = merge(left, right);
        }
        gap *= 2;
    }

    // Sve se skupilo u prvoj. Ako lista uopšte nema, odgovor je None.
    lists.into_iter().next().flatten()
}
