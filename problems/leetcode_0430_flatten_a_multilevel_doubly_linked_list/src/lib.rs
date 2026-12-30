//! LeetCode 430: Flatten a Multilevel Doubly Linked List.
//! https://leetcode.com/problems/flatten-a-multilevel-doubly-linked-list/
//!
//! Čvor dvostruko povezane liste sme da ima i podlistu (`child`), a ona opet
//! svoje. Preveži sve u jednu listu: podlista dolazi odmah iza svog čvora.
//! Čvorova je od 0 do 1.000.

pub mod rest_stack;
pub mod return_tail;
pub mod splice;

use leetcode_types::Multi;

pub type Solver = fn(Multi) -> Multi;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("rest_stack", rest_stack::flatten),
    ("return_tail", return_tail::flatten),
    ("splice", splice::flatten),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{MultiNode, multi_flat_to_vec, multi_from};
    use std::cell::RefCell;
    use std::rc::Rc;

    type Node = Rc<RefCell<MultiNode>>;
    type Part = (Option<usize>, Vec<i32>);

    /// Čvorovi redom kojim treba da stoje: čvor, njegova podlista, ostatak.
    fn expected(head: &Multi) -> Vec<Node> {
        let mut out: Vec<Node> = Vec::new();
        let mut stack: Vec<Node> = head.iter().cloned().collect();
        while let Some(node) = stack.pop() {
            stack.extend(node.borrow().next.clone());
            stack.extend(node.borrow().child.clone());
            out.push(node);
        }
        out
    }

    fn check(parts: &[Part]) -> Vec<i32> {
        let parts: Vec<_> = parts.iter().map(|(up, v)| (*up, v.as_slice())).collect();
        let mut values = Vec::new();
        for (name, solve) in SOLUTIONS {
            let head = multi_from(&parts);
            let before = expected(&head);
            values = before.iter().map(|n| n.borrow().val).collect();
            let flat = solve(head);
            // Proverava i da nema podlista i da se prev slaže sa next.
            assert_eq!(multi_flat_to_vec(&flat), values, "{name}");
            let mut at = flat.clone();
            for node in &before {
                let now = at.expect("lista je kraća");
                assert!(Rc::ptr_eq(&now, node), "{name}: tuđ čvor");
                at = now.borrow().next.clone();
            }
            drop(flat);
            // Vlasnici su spisak `before` i, osim kod prvog, prethodnik.
            for (i, node) in before.iter().enumerate() {
                assert_eq!(Rc::strong_count(node), 1 + usize::from(i > 0), "{name}");
                let is_last = i + 1 == before.len();
                assert_eq!(Rc::weak_count(node), usize::from(!is_last), "{name}");
            }
        }
        values
    }

    #[test]
    fn leetcode_examples() {
        let parts = [
            (None, vec![1, 2, 3, 4, 5, 6]),
            (Some(2), vec![7, 8, 9, 10]),
            (Some(7), vec![11, 12]),
        ];
        assert_eq!(check(&parts), [1, 2, 3, 7, 8, 11, 12, 9, 10, 4, 5, 6]);
        assert_eq!(check(&[(None, vec![1, 2]), (Some(0), vec![3])]), [1, 3, 2]);
        assert_eq!(check(&[]), []);
    }

    #[test]
    fn borders() {
        assert_eq!(check(&[(None, vec![100_000])]), [100_000]);
        assert_eq!(check(&[(None, vec![5, 5, 5])]), [5, 5, 5]);
        // Podlista na poslednjem čvoru: iza nje nema ostatka.
        let parts = [(None, vec![1, 2]), (Some(1), vec![3, 4])];
        assert_eq!(check(&parts), [1, 2, 3, 4]);
        // Poslednji čvor podliste ima svoju podlistu, a ostatak postoji.
        let parts = [
            (None, vec![1, 9]),
            (Some(0), vec![2, 3]),
            (Some(3), vec![4, 5]),
        ];
        assert_eq!(check(&parts), [1, 2, 3, 4, 5, 9]);
        // Dve podliste na istom nivou, na susednim čvorovima.
        let parts = [
            (None, vec![1, 4]),
            (Some(0), vec![2, 3]),
            (Some(1), vec![5]),
        ];
        assert_eq!(check(&parts), [1, 2, 3, 4, 5]);
    }

    /// Najviše nivoa: svaki čvor je sam u svojoj podlisti, sa i bez ostatka.
    #[test]
    fn deepest() {
        let all: Vec<i32> = (1..=1_000).collect();
        let parts: Vec<Part> = (0..1_000)
            .map(|i: usize| (i.checked_sub(1), vec![i as i32 + 1]))
            .collect();
        assert_eq!(check(&parts), all);

        // Po dva čvora na nivou: prvi ima podlistu, drugi čeka.
        let parts: Vec<Part> = (0..500)
            .map(|i: usize| {
                let up = i.checked_sub(1).map(|above| 2 * above);
                (up, vec![i as i32 + 1, 1_000 - i as i32])
            })
            .collect();
        assert_eq!(check(&parts), all);
    }

    #[test]
    fn random_lists() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for round in 0..3_000 {
            let n = if round < 30 { 1_000 } else { 1 + below(20) };
            let longest = 1 + below(8);
            let mut free: Vec<usize> = Vec::new();
            let mut parts: Vec<Part> = Vec::new();
            let mut made = 0;
            while made < n {
                let up = (made > 0).then(|| free.swap_remove(below(free.len())));
                let len = (1 + below(longest)).min(n - made);
                parts.push((up, (0..len).map(|_| below(100) as i32 + 1).collect()));
                free.extend(made..made + len);
                made += len;
            }
            assert_eq!(check(&parts).len(), n);
        }
    }
}
