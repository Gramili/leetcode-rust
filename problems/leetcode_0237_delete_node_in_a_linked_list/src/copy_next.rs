//! Sledeći čvor se useli na mesto ovog, pa nestaje njegova kutija, a ne
//! ova. Vreme O(1), dodatna memorija O(1).

use leetcode_types::ListNode;

pub fn delete_node(
    // Samo ovaj čvor: prethodnik se odavde ne vidi.
    node: &mut ListNode,
) {
    // Sledeći se izvadi iz liste. Zadatak obećava da postoji.
    let next = node.next.take().expect("čvor nije poslednji");
    // Sve iz njega, i vrednost i strelica ka ostatku, prelazi ovamo. Stara
    // vrednost je time prepisana, a prazna kutija se oslobodi.
    *node = *next;
}
