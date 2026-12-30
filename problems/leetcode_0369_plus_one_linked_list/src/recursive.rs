//! Rekurzija: svaki poziv javi da li iz njegovog dela izlazi prenos.
//! Vreme O(n), dodatna memorija O(n).

use leetcode_types::ListNode;

pub fn plus_one(head: Option<Box<ListNode>>) -> Option<Box<ListNode>> {
    /// Doda jedan broju koji ovde počinje; `true` znači da prenos ostaje.
    fn add(spot: &mut Option<Box<ListNode>>) -> bool {
        // Iza poslednje cifre: jedinica koju dodajemo ulazi kao prenos.
        let Some(node) = spot else { return true };
        if !add(&mut node.next) {
            return false;
        }
        // Prenos je stigao do ove cifre.
        if node.val == 9 {
            node.val = 0;
            return true;
        }
        node.val += 1;
        false
    }

    let mut head = head;
    if add(&mut head) {
        // Prenos je izašao i iz prve cifre: 99 + 1 = 100.
        head = Some(Box::new(ListNode { val: 1, next: head }));
    }
    head
}
