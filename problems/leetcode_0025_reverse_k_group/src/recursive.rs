//! Rekurzija: odseci grupu, sredi ostatak, pa grupu prebaci ispred njega.
//! Vreme O(n), dodatna memorija O(n) za stek kad je k malo.

use leetcode_types::ListNode;

pub fn reverse_k_group(
    // Lista je naša: čvorovi idu u rekurziju i vraćaju se iz nje.
    head: Option<Box<ListNode>>,
    k: i32,
) -> Option<Box<ListNode>> {
    type List = Option<Box<ListNode>>;

    fn go(mut list: List, k: i32) -> List {
        // Pređi k čvorova. Na kraju end pokazuje na mesto iza grupe.
        let mut end = &mut list;
        for _ in 0..k {
            match end {
                Some(node) => end = &mut node.next,
                // Grupa nije potpuna, pa ostaje kako jeste.
                None => return list,
            }
        }

        // Preseci listu na tom mestu i prvo sredi sve iza grupe.
        let mut done = go(end.take(), k);

        // Čvorovi grupe idu jedan po jedan ispred sređenog dela. Prvi iz
        // grupe tako završi na njenom kraju.
        while let Some(mut node) = list {
            list = node.next.take();
            node.next = done;
            done = Some(node);
        }
        done
    }

    go(head, k)
}
