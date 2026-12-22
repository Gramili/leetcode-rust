//! Okreni prvu polovinu liste u mestu, pa obe polovine čitaj od sredine ka
//! krajevima. Vreme O(n), dodatna memorija O(1).

use leetcode_types::ListNode;

pub fn is_palindrome(
    // Lista je naša, pa strelice smeju da se menjaju.
    head: Option<Box<ListNode>>,
) -> bool {
    // Da bi se znalo gde je sredina, lista se prvo prebroji.
    let mut length = 0;
    let mut current = head.as_deref();
    while let Some(node) = current {
        length += 1;
        current = node.next.as_deref();
    }

    // Prva polovina prelazi u `left`, čvor po čvor, pa je tamo obrnuta.
    let mut left = None;
    let mut right = head;
    for _ in 0..length / 2 {
        let Some(mut node) = right else {
            return false; // ne dešava se: polovina je kraća od liste
        };
        // Strelica se okreće, a ono na šta je pokazivala postaje ostatak.
        right = std::mem::replace(&mut node.next, left);
        left = Some(node);
    }

    // Kod neparnog broja čvorova srednji nema par, i preskače se.
    if length % 2 == 1 {
        right = right.and_then(|middle| middle.next);
    }

    // Obe polovine su iste dužine i kreću od sredine. Upoređeni čvorovi se
    // usput oslobađaju.
    while let (Some(a), Some(b)) = (left, right) {
        if a.val != b.val {
            return false;
        }
        left = a.next;
        right = b.next;
    }
    true
}
