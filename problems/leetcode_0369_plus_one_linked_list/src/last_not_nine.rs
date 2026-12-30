//! Poslednja cifra koja nije 9: ona raste, a sve iza nje postaje nula.
//! Vreme O(n), dodatna memorija O(1).

use leetcode_types::ListNode;

pub fn plus_one(head: Option<Box<ListNode>>) -> Option<Box<ListNode>> {
    // Nula ispred broja: tako cifra manja od 9 uvek postoji.
    let mut front = ListNode { val: 0, next: head };
    let mut keep = &mut front;
    loop {
        // Pogled unapred, preko devetki, do prve druge cifre.
        let mut steps = 1;
        let mut ahead = keep.next.as_deref();
        while let Some(node) = ahead.filter(|node| node.val == 9) {
            ahead = node.next.as_deref();
            steps += 1;
        }
        // Do kraja su same devetke, pa je `keep` ona koja se traži.
        if ahead.is_none() {
            break;
        }
        // Inače `keep` prelazi na tu cifru.
        for _ in 0..steps {
            keep = keep.next.as_deref_mut().unwrap();
        }
    }

    keep.val += 1;
    let mut nines = keep.next.as_deref_mut();
    while let Some(node) = nines {
        node.val = 0;
        nines = node.next.as_deref_mut();
    }

    // Nula ispred broja ostaje u rezultatu samo ako je porasla.
    if front.val == 1 {
        return Some(Box::new(front));
    }
    front.next
}
