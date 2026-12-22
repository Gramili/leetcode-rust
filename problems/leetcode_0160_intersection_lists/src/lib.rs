//! LeetCode 160: Intersection of Two Linked Lists.
//! https://leetcode.com/problems/intersection-of-two-linked-lists/
//!
//! Dve jednostruko povezane liste se možda spajaju u jednom čvoru i od
//! njega dele rep. Vrati taj čvor, ili `None` ako zajedničkog dela nema.
//! LeetCode ovaj zadatak nema u Rustu, jer dve `Option<Box<ListNode>>`
//! liste ne mogu da dele čvorove; potpis je prevod njegovog, sa
//! `CycleList` iz `leetcode_types` (ovde bez kruga).

pub mod brute_force;
pub mod equal_lengths;
pub mod floyd_cycle;
pub mod hash_set;
pub mod switch_lists;

use leetcode_types::{CycleList, CycleNode, cycle_list_from};
use std::cell::RefCell;
use std::rc::Rc;

pub type Solver = fn(CycleList, CycleList) -> CycleList;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 5] = [
    ("brute_force", brute_force::get_intersection_node),
    ("hash_set", hash_set::get_intersection_node),
    ("equal_lengths", equal_lengths::get_intersection_node),
    ("switch_lists", switch_lists::get_intersection_node),
    ("floyd_cycle", floyd_cycle::get_intersection_node),
];

/// Dve liste iz LeetCode ulaza. Lista A je cela `list_a`. Lista B ima
/// svojih `skip_b` čvorova iz `list_b`, a zatim se nastavlja čvorom
/// `skip_a` liste A. Kad je `skip_a` dužina liste A, preseka nema i B je
/// cela `list_b`. Posle upotrebe pozovi `cycle_free` za obe liste.
pub fn two_lists(
    list_a: &[i32],
    list_b: &[i32],
    skip_a: usize,
    skip_b: usize,
) -> (CycleList, CycleList) {
    let head_a = cycle_list_from(list_a, -1);
    // Čvor liste A od kog počinje zajednički rep.
    let mut shared = head_a.clone();
    for _ in 0..skip_a {
        shared = shared.and_then(|node| node.borrow().next.clone());
    }
    let own_b = if shared.is_some() {
        &list_b[..skip_b]
    } else {
        list_b
    };
    // Svoji čvorovi liste B, od kraja ka početku.
    let mut head_b = shared;
    for &val in own_b.iter().rev() {
        let node = CycleNode { val, next: head_b };
        head_b = Some(Rc::new(RefCell::new(node)));
    }
    (head_a, head_b)
}

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::cycle_free;

    /// Liste sa `own_a` i `own_b` sopstvenih čvorova i `shared` zajedničkih.
    fn check_shape(own_a: &[i32], own_b: &[i32], shared: &[i32]) {
        let list_a: Vec<i32> = own_a.iter().chain(shared).copied().collect();
        let list_b: Vec<i32> = own_b.iter().chain(shared).copied().collect();
        check(
            &list_a,
            &list_b,
            own_a.len(),
            own_b.len(),
            !shared.is_empty(),
        );
    }

    fn check(list_a: &[i32], list_b: &[i32], skip_a: usize, skip_b: usize, meet: bool) {
        for (name, solve) in SOLUTIONS {
            // Kvadratno rešenje za najveće liste traje predugo u testu.
            if name == "brute_force" && list_a.len() * list_b.len() > 10_000_000 {
                continue;
            }
            let (a, b) = if meet {
                two_lists(list_a, list_b, skip_a, skip_b)
            } else {
                two_lists(list_a, list_b, list_a.len(), list_b.len())
            };
            let got = solve(a.clone(), b.clone());
            // Odgovor mora da bude baš čvor iz liste A, ne iste vrednosti.
            // `cycle_index` pazi na krug i zato je kvadratan; ovde kruga nema.
            let at = got.as_ref().and_then(|target| {
                let (mut i, mut at) = (0, a.clone());
                while let Some(node) = at {
                    if Rc::ptr_eq(&node, target) {
                        return Some(i);
                    }
                    i += 1;
                    at = node.borrow().next.clone();
                }
                None
            });
            let empty = got.is_none();
            drop(got);
            // Liste moraju da ostanu iste: ista dužina i isti kraj.
            let len = |head: &CycleList| {
                let (mut count, mut at) = (0, head.clone());
                while let Some(node) = at {
                    count += 1;
                    at = node.borrow().next.clone();
                }
                count
            };
            assert_eq!((len(&a), len(&b)), (list_a.len(), list_b.len()), "{name}");
            cycle_free(&a);
            cycle_free(&b);
            let want = meet.then_some(skip_a);
            assert_eq!(at, want, "{name}: {list_a:?} {list_b:?} {skip_a} {skip_b}");
            assert_eq!(empty, !meet, "{name}: čvor van liste A");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[4, 1, 8, 4, 5], &[5, 6, 1, 8, 4, 5], 2, 3, true);
        check(&[1, 9, 1, 2, 4], &[3, 2, 4], 3, 1, true);
        check(&[2, 6, 4], &[1, 5], 3, 2, false);
    }

    #[test]
    fn edge_cases() {
        // Presek već na glavi jedne ili obe liste.
        check_shape(&[], &[1, 2], &[7, 8]);
        check_shape(&[1, 2], &[], &[7, 8]);
        check_shape(&[], &[], &[7, 8]);
        // Presek tek na poslednjem čvoru.
        check_shape(&[1, 2, 3], &[4], &[9]);
        // Iste vrednosti pre preseka: vrednost ne kaže gde je presek.
        check_shape(&[8, 8], &[8, 8, 8], &[8, 8]);
        // Bez preseka, iste i različite dužine, i liste od jednog čvora.
        check_shape(&[1, 2, 3], &[1, 2, 3], &[]);
        check_shape(&[1], &[1, 2, 3, 4], &[]);
        check_shape(&[1], &[1], &[]);
        check_shape(&[], &[], &[1]);
    }

    #[test]
    fn largest_lists() {
        // Zadatak dozvoljava do 30.000 čvorova po listi.
        let long: Vec<i32> = (1..=30_000).collect();
        let short: Vec<i32> = (1..=10).collect();
        check_shape(&long[10..], &short, &long[..10]);
        check_shape(&short, &long[1..], &[1]);
        check_shape(&long, &long, &[]);
        check_shape(&[], &long[..1], &long[1..]);
        // Kvadratno rešenje bar na srednjoj veličini.
        check_shape(&long[..2_000], &long[..1_000], &long[..1_000]);
    }

    #[test]
    fn random_lists() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..3_000 {
            let mut part = |most: u64| -> Vec<i32> {
                let len = next(most) as usize;
                (0..len).map(|_| next(4) as i32 + 1).collect()
            };
            let (own_a, own_b) = (part(12), part(12));
            // Bar po jedan čvor u svakoj listi.
            let shared = if own_a.is_empty() || own_b.is_empty() {
                vec![1]
            } else {
                part(8)
            };
            check_shape(&own_a, &own_b, &shared);
        }
    }
}
