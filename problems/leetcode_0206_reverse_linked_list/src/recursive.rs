//! Rekurzija: prvo obrni sve iza čvora, pa ga stavi na kraj.
//! Vreme O(n), dodatna memorija O(n) za otvorene pozive.

use leetcode_types::ListNode;

pub fn reverse_list(
    // Lista je naša: svaki poziv preuzme po jedan čvor.
    head: Option<Box<ListNode>>,
) -> Option<Box<ListNode>> {
    type List = Option<Box<ListNode>>;

    /// U prazno mesto `slot` upiše obrnutu listu. Vraća prazno mesto iza
    /// njenog poslednjeg čvora: tu pozivalac stavlja svoj čvor.
    fn turn(list: List, slot: &mut List) -> &mut List {
        let Some(mut node) = list else {
            return slot; // nema čvorova, mesto ostaje prazno
        };
        // Prvo svi iza ovog čvora. On za to vreme čeka u ovom pozivu.
        let end = turn(node.next.take(), slot);
        // Svi su već poređani, pa je mesto ovog čvora iza njih.
        &mut end.insert(node).next
    }

    let mut result = None;
    turn(head, &mut result);
    result
}
