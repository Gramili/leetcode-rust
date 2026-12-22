//! Hip čuva početak svake liste, pa se najmanji uvek nalazi na vrhu.
//! Vreme O(n log k), dodatna memorija O(k), gde je n ukupan broj čvorova.

use leetcode_types::ListNode;
use std::cmp::Reverse;
use std::collections::BinaryHeap;

pub fn merge_k_lists(
    // U nizu ostaju ostaci lista, svaki na svom mestu.
    mut lists: Vec<Option<Box<ListNode>>>,
) -> Option<Box<ListNode>> {
    // U hipu je po jedan par za svaku listu: vrednost njenog početka i
    // njen redni broj. Reverse obrće poređenje, pa je na vrhu najmanji.
    let mut heap = BinaryHeap::with_capacity(lists.len());
    for (i, list) in lists.iter().enumerate() {
        if let Some(node) = list {
            heap.push(Reverse((node.val, i)));
        }
    }

    // tail je uvek prazno mesto na kraju rezultata.
    let mut head = None;
    let mut tail = &mut head;

    // Vrh hipa kaže u kojoj listi je najmanji preostali čvor.
    while let Some(Reverse((_, i))) = heap.pop() {
        let mut node = lists[i].take().unwrap();
        lists[i] = node.next.take();

        // Ta lista ima nov početak, pa se on prijavi hipu.
        if let Some(next) = &lists[i] {
            heap.push(Reverse((next.val, i)));
        }

        tail = &mut tail.insert(node).next;
    }
    head
}
