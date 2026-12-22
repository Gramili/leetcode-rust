//! Zamena vrednosti: čvorovi stoje, a brojevi u njima menjaju mesta.
//! Vreme O(n), dodatna memorija O(n) za adrese vrednosti iz dela.

use leetcode_types::ListNode;

pub fn reverse_between(
    mut head: Option<Box<ListNode>>,
    left: i32,
    right: i32,
) -> Option<Box<ListNode>> {
    // Za svaki čvor od left do right pamti se gde mu je vrednost. U nizu
    // su reference kroz koje sme da se piše, a ne kopije brojeva.
    let mut spots: Vec<&mut i32> = Vec::new();
    let mut rest = head.as_deref_mut();
    for at in 1..=right {
        // Zadatak garantuje right <= n, pa se ovde izlazi samo na kraju
        // neispravnog ulaza.
        let Some(node) = rest else { break };
        if at >= left {
            spots.push(&mut node.val);
        }
        // val i next su odvojena polja, pa smeju da budu pozajmljena
        // u isto vreme.
        rest = node.next.as_deref_mut();
    }

    // Prvi menja mesto sa poslednjim, pa se oba skidaju sa krajeva.
    // Kad ostane jedan broj ili nijedan, šablon više ne odgovara.
    let mut middle = &mut spots[..];
    while let [first, inner @ .., last] = middle {
        std::mem::swap(*first, *last);
        middle = inner;
    }
    head
}
