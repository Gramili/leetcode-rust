//! Brojanje koraka: zadatak dozvoljava najviše 10.000 čvorova, pa lista
//! kroz koju se može napraviti više koraka mora da ima krug.
//! Vreme O(granica), dodatna memorija O(1).

use leetcode_types::CycleList;

pub fn has_cycle(head: CycleList) -> bool {
    // Najveća dužina liste po uslovu zadatka.
    const MOST_NODES: usize = 10_000;
    let mut at = head;
    // Posle MOST_NODES koraka bez kraja bili smo na MOST_NODES + 1
    // čvorova, a toliko različitih ne postoji.
    for _ in 0..MOST_NODES {
        match at {
            Some(node) => at = node.borrow().next.clone(),
            None => return false,
        }
    }
    at.is_some()
}
