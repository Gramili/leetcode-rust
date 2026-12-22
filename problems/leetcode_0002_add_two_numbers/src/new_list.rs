//! Jedan prolaz: saberi cifru po cifru i dodaj čvorove na kraj nove liste.
//! Vreme O(max(m, n)), dodatna memorija O(1) ne računajući sam rezultat.

use leetcode_types::ListNode;

pub fn add_two_numbers(
    mut l1: Option<Box<ListNode>>,
    mut l2: Option<Box<ListNode>>,
) -> Option<Box<ListNode>> {
    let mut head = None;
    // tail pokazuje na prazno mesto na kraju rezultata, tamo gde dolazi
    // sledeći čvor. Na početku je to sam početak liste.
    let mut tail = &mut head;
    let mut carry = 0;

    // Radimo dok ima cifara u bar jednoj listi ili dok postoji prenos.
    while l1.is_some() || l2.is_some() || carry > 0 {
        let mut sum = carry;
        // take() uzima čvor iz promenljive i ostavlja None. Ako je lista
        // potrošena, blok se preskače, što je isto kao sabiranje sa nulom.
        if let Some(node) = l1.take() {
            sum += node.val;
            l1 = node.next;
        }
        if let Some(node) = l2.take() {
            sum += node.val;
            l2 = node.next;
        }

        // Zbir je najviše 9 + 9 + 1 = 19, pa je prenos uvek 0 ili 1.
        carry = sum / 10;

        // insert upisuje čvor na prazno mesto i vraća referencu na njega.
        // Novo prazno mesto je njegovo polje next.
        tail = &mut tail.insert(Box::new(ListNode::new(sum % 10))).next;
    }
    head
}
