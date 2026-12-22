//! Rekurzija: pozivi koji čekaju pamte čvorove umesto steka.
//! Vreme O(n), dodatna memorija O(n) za pozive.

use leetcode_types::ListNode;

pub fn reverse_between(
    head: Option<Box<ListNode>>,
    left: i32,
    right: i32,
) -> Option<Box<ListNode>> {
    type List = Option<Box<ListNode>>;

    /// Upisuje u `slot` prvih `count` čvorova liste obrnuto, pa ostatak.
    /// Vraća mesto na kom počinje ostatak: tu pozivalac stavlja svoj čvor.
    fn turn(list: List, count: i32, slot: &mut List) -> &mut List {
        // Deo je potrošen: sve što je preostalo ide na kraj netaknuto.
        if count == 0 {
            *slot = list;
            return slot;
        }
        let mut node = list.unwrap();
        // Prvo svi iza ovog čvora, jer oni u rezultatu idu ispred njega.
        let end = turn(node.next.take(), count - 1, slot);
        // Čvor staje između već obrnutih i ostatka.
        node.next = end.take();
        &mut end.insert(node).next
    }

    /// Dok deo ne počne, čvor zadržava svoje mesto, a posao se prepušta
    /// istom pitanju za kraću listu: i left i right su za jedan manji.
    fn walk(list: List, left: i32, right: i32) -> List {
        if left > 1 {
            let mut node = list?;
            node.next = walk(node.next.take(), left - 1, right - 1);
            return Some(node);
        }
        let mut result = None;
        turn(list, right, &mut result);
        result
    }

    walk(head, left, right)
}
