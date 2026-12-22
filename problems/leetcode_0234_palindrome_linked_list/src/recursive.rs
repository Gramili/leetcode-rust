//! Rekurzija: pozivi se zatvaraju od kraja liste, a jedna referenca za to
//! vreme ide od početka. Vreme O(n), dodatna memorija O(n) za pozive.

use leetcode_types::ListNode;

pub fn is_palindrome(
    // Lista se samo čita, a oslobodi se na kraju funkcije.
    head: Option<Box<ListNode>>,
) -> bool {
    /// Čvor na kom se stoji, ili `None` iza kraja liste.
    type Spot<'a> = Option<&'a ListNode>;

    /// Da li se sve od `back` do kraja liste slaže sa početkom. Posle toga
    /// je `front` pomeren za toliko čvorova.
    fn matches<'a>(back: Spot<'a>, front: &mut Spot<'a>) -> bool {
        let Some(node) = back else {
            return true; // iza poslednjeg čvora nema šta da se poredi
        };
        // Prvo svi iza ovog čvora: tako se poslednji poredi prvi.
        if !matches(node.next.as_deref(), front) {
            return false;
        }
        let Some(mirror) = *front else {
            return false; // ne dešava se: obe strane broje iste čvorove
        };
        *front = mirror.next.as_deref();
        mirror.val == node.val
    }

    let mut front = head.as_deref();
    matches(head.as_deref(), &mut front)
}
