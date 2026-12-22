//! LeetCode 117: Populating Next Right Pointers in Each Node II.
//! https://leetcode.com/problems/populating-next-right-pointers-in-each-node-ii/
//!
//! Isto što i 116, ali za stablo bilo kog oblika: deca smeju da nedostaju, pa
//! sused ne mora da bude dete susednog roditelja. Čvorova ima od 0 do 6.000.

pub mod growing_list;
pub mod last_at_depth;
pub mod right_first;
pub mod two_levels;

use leetcode_types::Linked;

pub type Solver = fn(Linked) -> Linked;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("two_levels", two_levels::connect),
    ("last_at_depth", last_at_depth::connect),
    ("right_first", right_first::connect),
    ("growing_list", growing_list::connect),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{Node, linked_from};
    use std::cell::RefCell;
    use std::rc::{Rc, Weak};

    type Spot = Rc<RefCell<Node>>;

    /// Nivoi pročitani samo iz veza left i right.
    fn levels(root: &Linked) -> Vec<Vec<Spot>> {
        let mut out = Vec::new();
        let mut level: Vec<Spot> = root.iter().cloned().collect();
        while !level.is_empty() {
            let below = level.iter().flat_map(|node| {
                let node = node.borrow();
                [node.left.clone(), node.right.clone()]
            });
            let below = below.flatten().collect();
            out.push(std::mem::replace(&mut level, below));
        }
        out
    }

    /// `make` svaki put pravi isto stablo, jer ga rešenje menja.
    fn check(make: impl Fn() -> Linked) {
        for (name, solve) in SOLUTIONS {
            let before = make();
            let expected = levels(&before);
            let values: Vec<i32> = expected.iter().flatten().map(|n| n.borrow().val).collect();
            let root = solve(before);
            for level in &expected {
                for (i, node) in level.iter().enumerate() {
                    let node = node.borrow();
                    match (&node.next, level.get(i + 1)) {
                        (None, None) => {}
                        (Some(a), Some(b)) => assert!(Rc::ptr_eq(a, b), "{name}: pogrešan sused"),
                        (a, _) => panic!("{name}: {} ima suseda: {}", node.val, a.is_some()),
                    }
                }
            }
            // Oblik i vrednosti su ostali isti.
            let after = levels(&root);
            let same = after.iter().flatten().zip(expected.iter().flatten());
            assert!(same.clone().all(|(a, b)| Rc::ptr_eq(a, b)), "{name}");
            assert!(
                same.zip(values).all(|((a, _), v)| a.borrow().val == v),
                "{name}"
            );
            // Veze idu samo udesno, pa krugova nema i sve se oslobodi.
            let weak: Vec<Weak<_>> = expected.iter().flatten().map(Rc::downgrade).collect();
            drop((after, expected, root));
            assert!(
                weak.iter().all(|w| w.upgrade().is_none()),
                "{name}: ostao je čvor"
            );
        }
    }

    fn node(val: i32, left: Linked, right: Linked) -> Linked {
        let mut node = Node::new(val);
        (node.left, node.right) = (left, right);
        Some(Rc::new(RefCell::new(node)))
    }

    fn from(values: &[i32]) -> Linked {
        let spots: Vec<Option<i32>> = values.iter().map(|&x| (x != 0).then_some(x)).collect();
        linked_from(&spots)
    }

    #[test]
    fn leetcode_examples() {
        check(|| from(&[1, 2, 3, 4, 5, 0, 7]));
        check(|| None);
    }

    /// Sused je nekoliko roditelja dalje, i to se vidi tek niže.
    #[test]
    fn far_neighbours() {
        check(|| from(&[1, 2, 3, 4, 5, 6, 7, 8, 0, 0, 0, 0, 0, 0, 9]));
        // Levo pre desnog ovde greši: 7 traži suseda preko čvora 5, a on bi
        // svoju vezu ka 6 dobio tek kad se obradi desno podstablo.
        check(|| from(&[1, 2, 3, 4, 0, 5, 6, 7, 0, 0, 0, 0, 8]));
        check(|| from(&[5]));
        check(|| from(&[1, 0, 2, 3, 0, 0, 4]));
        check(|| from(&[7, 7, 7, 0, 7, 7]));
    }

    /// Najdublja dozvoljena stabla: levo, desno i naizmenično.
    ///
    /// Test dobija nit sa 2 MB steka, a u probnoj verziji programa rekurzija
    /// od 6.000 poziva traži više. Zato ovde radi nit od 8 MB, koliko na
    /// Linuxu obično ima i glavna nit programa.
    #[test]
    fn deepest_chains() {
        let chains = || {
            for side in [|_| true, |_| false, |x| x % 2 == 0] {
                check(|| {
                    (0..6_000).fold(None, |below, x: i32| {
                        let val = x % 201 - 100;
                        if side(x) {
                            node(val, below, None)
                        } else {
                            node(val, None, below)
                        }
                    })
                });
            }
        };
        let wide = std::thread::Builder::new().stack_size(8 << 20);
        wide.spawn(chains).unwrap().join().unwrap();
    }

    /// Najšire: potpuno stablo od 6.000 čvorova.
    #[test]
    fn widest_tree() {
        check(|| from(&[1; 6_000]));
    }

    #[test]
    fn random_trees() {
        fn next(state: &mut u64, limit: usize) -> usize {
            *state ^= *state << 13;
            *state ^= *state >> 7;
            *state ^= *state << 17;
            ((*state >> 20) % limit as u64) as usize
        }
        fn grow(n: usize, state: &mut u64) -> Linked {
            if n == 0 {
                return None;
            }
            let left = next(state, n);
            let val = next(state, 201) as i32 - 100;
            node(val, grow(left, state), grow(n - 1 - left, state))
        }
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        for round in 0..2_000 {
            let n = if round < 20 {
                6_000
            } else {
                next(&mut state, 30)
            };
            let seed = state;
            check(|| grow(n, &mut seed.clone()));
        }
    }
}
