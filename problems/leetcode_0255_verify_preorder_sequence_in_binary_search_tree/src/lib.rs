//! LeetCode 255: Verify Preorder Sequence in Binary Search Tree.
//! https://leetcode.com/problems/verify-preorder-sequence-in-binary-search-tree/
//!
//! Da li je niz različitih brojeva preorder (čvor, levo, desno) nekog
//! stabla pretrage? Niz ima od 1 do 10^4 brojeva, svaki od 1 do 10^4.

pub mod ancestor_stack;
pub mod in_place_stack;
pub mod split_parts;
pub mod value_bounds;

pub type Solution = fn(Vec<i32>) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("split_parts", split_parts::verify_preorder),
    ("value_bounds", value_bounds::verify_preorder),
    ("ancestor_stack", ancestor_stack::verify_preorder),
    ("in_place_stack", in_place_stack::verify_preorder),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(preorder: &[i32], expected: bool) {
        for (name, solve) in SOLUTIONS {
            let what = &preorder[..preorder.len().min(20)];
            assert_eq!(solve(preorder.to_vec()), expected, "{name}: {what:?}");
        }
    }

    /// Uzor: brojevi se redom dodaju u stablo pretrage. Ako niz jeste
    /// preorder, nastane baš to stablo, pa je njegov preorder isti niz.
    fn by_building(values: &[i32]) -> bool {
        #[derive(Clone, Copy)]
        struct Node {
            val: i32,
            kids: [Option<usize>; 2],
        }
        let mut nodes: Vec<Node> = Vec::new();
        for &val in values {
            let new = nodes.len();
            nodes.push(Node {
                val,
                kids: [None; 2],
            });
            let mut at = 0;
            while at != new {
                let side = usize::from(val > nodes[at].val);
                at = *nodes[at].kids[side].get_or_insert(new);
            }
        }
        let mut out = Vec::new();
        let mut waiting = vec![0; usize::from(!nodes.is_empty())];
        while let Some(at) = waiting.pop() {
            out.push(nodes[at].val);
            waiting.extend(nodes[at].kids.iter().rev().flatten());
        }
        out == values
    }

    /// Preorder nasumičnog stabla pretrage sa vrednostima low..low + n.
    fn preorder(low: i32, n: usize, next: &mut impl FnMut(usize) -> usize, out: &mut Vec<i32>) {
        if n > 0 {
            let left = next(n);
            let root = low + left as i32;
            out.push(root);
            preorder(low, left, next, out);
            preorder(root + 1, n - 1 - left, next, out);
        }
    }

    fn random() -> impl FnMut(usize) -> usize {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[5, 2, 1, 3, 6], true);
        check(&[5, 2, 6, 1, 3], false);
    }

    #[test]
    fn small_cases() {
        check(&[], true);
        check(&[7], true);
        check(&[1, 2], true);
        check(&[2, 1], true);
        // Najmanji neispravan oblik: srednji, najveći, najmanji.
        check(&[2, 3, 1], false);
        // Poslednji broj je manji od roditelja, ali ne i od pretka.
        check(&[8, 3, 1, 6, 4, 10, 9, 14, 5], false);
        check(&[8, 3, 1, 6, 4, 10, 9, 14, 13], true);
        check(&[8, 3, 1, 6, 4, 10, 14, 9], false);
        check(&[8, 3, 1, 6, 4, 10, 14, 12], true);
        // Krajevi tipa su van ograničenja, ali stek sa njima radi.
        let ends = [0, i32::MIN, i32::MAX];
        assert!(ancestor_stack::verify_preorder(ends.to_vec()));
        assert!(in_place_stack::verify_preorder(ends.to_vec()));
    }

    /// Svih 7! + 6! + ... redosleda. Ispravnih je tačno Katalanov broj.
    #[test]
    fn every_permutation() {
        fn go(rest: &mut Vec<i32>, taken: &mut Vec<i32>, good: &mut usize) {
            if rest.is_empty() {
                let expected = by_building(taken);
                check(taken, expected);
                *good += usize::from(expected);
            }
            for i in 0..rest.len() {
                taken.push(rest.remove(i));
                go(rest, taken, good);
                rest.insert(i, taken.pop().unwrap());
            }
        }
        for (n, catalan) in [1, 1, 2, 5, 14, 42, 132, 429].into_iter().enumerate() {
            let mut good = 0;
            go(&mut (1..=n as i32).collect(), &mut Vec::new(), &mut good);
            assert_eq!(good, catalan, "n = {n}");
        }
    }

    /// Ispravni nizovi, i isti takvi sa dva zamenjena broja.
    #[test]
    fn random_trees() {
        let mut next = random();
        let mut wrong = 0;
        for _ in 0..5_000 {
            let n = 1 + next(60);
            let mut values = Vec::new();
            preorder(1, n, &mut next, &mut values);
            check(&values, true);
            values.swap(next(n), next(n));
            let expected = by_building(&values);
            wrong += usize::from(!expected);
            check(&values, expected);
        }
        assert!(wrong > 1_000, "{wrong}");
    }

    /// Najduži niz i najveća dubina, u obe strane. Rekurzija ide 10.000
    /// poziva u dubinu, a nit testa ima samo 2 MB za stack.
    #[test]
    fn longest() {
        let work = || {
            let up: Vec<i32> = (1..=10_000).collect();
            let down: Vec<i32> = up.iter().rev().copied().collect();
            check(&up, true);
            check(&down, true);
            // 2, 3, ..., 10.000, pa 1: greška je na samom kraju.
            check(&[&up[1..], &[1]].concat(), false);
            // Najmanji pa opadajući: sve je u desnoj strani korena.
            check(&[&[1], &down[..9_999]].concat(), true);
            let mut values = Vec::new();
            preorder(1, 10_000, &mut random(), &mut values);
            check(&values, true);
        };
        let big = std::thread::Builder::new().stack_size(64 << 20);
        big.spawn(work).unwrap().join().unwrap();
    }
}
