//! LeetCode 428: Serialize and Deserialize N-ary Tree.
//! https://leetcode.com/problems/serialize-and-deserialize-n-ary-tree/
//!
//! Napiši `serialize`, koja od stabla sa proizvoljnim brojem dece pravi
//! jedan tekst, i `deserialize`, koja iz tog teksta vraća isto stablo.
//! Oblik teksta nije propisan. Čvorova je od 0 do 10⁴, vrednosti su od 0
//! do 10⁴, a visina je najviše 1000.
//!
//! LeetCode ovaj zadatak nema u Rustu, pa je potpis prevod njegovog
//! (`NaryNode` iz `leetcode_types`). Svako rešenje je struktura `Codec`, a
//! `SOLUTIONS` za svaku daje obe funkcije.

pub mod child_count;
pub mod end_marker;
pub mod levels;
pub mod two_links;

use leetcode_types::Nary;

pub type Serialize = fn(Nary) -> String;
pub type Deserialize = fn(String) -> Nary;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se
/// modulom. Za svaki poziv se pravi nov `Codec`, kao na dva računara.
macro_rules! codec {
    ($module:ident) => {
        (
            stringify!($module),
            |root| $module::Codec::new().serialize(root),
            |data| $module::Codec::new().deserialize(data),
        )
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Serialize, Deserialize); 4] = [
    codec!(end_marker),
    codec!(levels),
    codec!(child_count),
    codec!(two_links),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{NaryNode, nary_free, nary_from, nary_to_vec};
    use std::cell::RefCell;
    use std::rc::Rc;

    /// Krug kroz jedno rešenje: vraćeno stablo je isto, čvorovi su novi, a
    /// ulaz je ostao kakav je bio. Poredi se zapis po nivoima, jer je `==`
    /// nad čvorovima rekurzivno.
    fn round_trip(tree: &Nary, name: &str, serialize: Serialize, deserialize: Deserialize) {
        let before = nary_to_vec(tree);
        let back = deserialize(serialize(tree.clone()));
        assert_eq!(nary_to_vec(tree), before, "{name} je promenio stablo");
        assert_eq!(nary_to_vec(&back), before, "{name}");
        if let (Some(old), Some(new)) = (tree, &back) {
            assert!(!Rc::ptr_eq(old, new), "{name} nije napravio novo");
        }
        for root in [tree, &back] {
            let mut waiting = Vec::from_iter(root.clone());
            while let Some(node) = waiting.pop() {
                // Jedan vlasnik je stablo, a drugi je `waiting`.
                assert_eq!(Rc::strong_count(&node), 2, "{name}: ostao je vlasnik");
                waiting.extend(node.borrow().children.iter().cloned());
            }
        }
        nary_free(back);
    }

    fn check(tree: &Nary) {
        for (name, serialize, deserialize) in SOLUTIONS {
            round_trip(tree, name, serialize, deserialize);
        }
    }

    /// Čvor 0 je koren, a `parent(i)` kaže pod koga ide čvor i.
    fn build(n: usize, val: impl Fn(usize) -> i32, mut parent: impl FnMut(usize) -> usize) -> Nary {
        let nodes: Vec<_> = (0..n)
            .map(|i| Rc::new(RefCell::new(NaryNode::new(val(i)))))
            .collect();
        for i in 1..n {
            let up = &nodes[parent(i)];
            up.borrow_mut().children.push(Rc::clone(&nodes[i]));
        }
        nodes.into_iter().next()
    }

    fn sample() -> Nary {
        let s = Some;
        // 7 -> 3 2 3; prva trojka -> 5; druga trojka -> 5
        nary_from(&[s(7), None, s(3), s(2), s(3), None, s(5), None, None, s(5)])
    }

    #[test]
    fn leetcode_examples() {
        let s = Some;
        check(&nary_from(&[
            s(1),
            None,
            s(3),
            s(2),
            s(4),
            None,
            s(5),
            s(6),
        ]));
        let deep = "1,null,2,3,4,5,null,null,6,7,null,8,null,9,10,null,null,11,null,12,\
                    null,13,null,null,14";
        let deep: Vec<_> = deep.split(',').map(|part| part.parse().ok()).collect();
        check(&nary_from(&deep));
        check(&None);
    }

    /// Poruke sa stranice, znak po znak.
    #[test]
    fn exact_messages() {
        let messages = SOLUTIONS.map(|(_, serialize, _)| serialize(sample()));
        assert_eq!(messages[0], "7,3,5,#,#,2,#,3,5,#,#,#,");
        assert_eq!(messages[1], "7,3,2,3,#,5,#,#,5,#,#,#,");
        let codes = |text: &str| text.chars().map(u32::from).collect::<Vec<_>>();
        assert_eq!(codes(&messages[2]), [7, 3, 3, 1, 5, 0, 2, 0, 3, 1, 5, 0]);
        assert_eq!(codes(&messages[3]), [30, 15, 20, 9, 14, 20]);
        let empty = SOLUTIONS.map(|(_, serialize, _)| serialize(None));
        assert_eq!(empty, [""; 4]);
    }

    /// Iste vrednosti istim redom, a različit oblik.
    #[test]
    fn shape_is_kept() {
        let star = || build(3, |_| 1, |_| 0);
        let chain = || build(3, |_| 1, |i| i - 1);
        check(&star());
        check(&chain());
        for (name, serialize, _) in SOLUTIONS {
            assert_ne!(serialize(star()), serialize(chain()), "{name}");
        }
    }

    #[test]
    fn every_value() {
        check(&build(10_001, |i| i as i32, |i| (i - 1) / 3));
    }

    /// Najdublje, najšire, i jedno razgranato stablo iz ograničenja.
    #[test]
    fn largest_allowed() {
        check(&build(1_000, |_| 10_000, |i| i - 1));
        check(&build(10_000, |_| 10_000, |_| 0));
        // deset grana, svaka duga skoro 1000
        check(&build(9_991, |i| i as i32, |i| i.saturating_sub(10)));
    }

    /// Tri rešenja ne zavise od dubine: 300 puta dublje od granice.
    #[test]
    fn far_deeper_than_allowed() {
        let tree = build(300_000, |i| i as i32 % 10_001, |i| i - 1);
        for (name, serialize, deserialize) in SOLUTIONS {
            if name != "end_marker" {
                round_trip(&tree, name, serialize, deserialize);
            }
        }
        nary_free(tree);
    }

    /// Rešenja koja pišu cifre primaju svaki i32, pa i negativne brojeve,
    /// iako ih zadatak ne traži.
    #[test]
    fn digits_take_any_value() {
        let values = [i32::MIN, -1, 0, i32::MAX, -10_000];
        let tree = build(5, |i| values[i], |i| i / 2);
        for (name, serialize, deserialize) in &SOLUTIONS[..2] {
            round_trip(&tree, name, *serialize, *deserialize);
        }
    }

    /// Dužine poruka koje se pominju na stranici: 10⁴ čvorova, vrednosti
    /// ravnomerno od 0 do 10⁴.
    #[test]
    fn message_sizes() {
        let val = |i: usize| (i * 7 % 10_001) as i32;
        let sizes = |tree: Nary| SOLUTIONS.map(|(_, serialize, _)| serialize(tree.clone()).len());
        let three = sizes(build(10_000, val, |i| (i - 1) / 3));
        let star = sizes(build(10_000, val, |_| 0));
        assert_eq!(three, [68_891, 68_891, 37_824, 29_456]);
        // Oblik menja samo zapis broja dece: 9.999 je tri bajta, a ne jedan.
        assert_eq!(star, [68_891, 68_891, 37_826, 29_456]);
    }

    #[test]
    fn random_trees() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for round in 0..4_000 {
            let n = next(30);
            let span = [1, 2, 10, 10_001][round % 4];
            let values: Vec<_> = (0..n).map(|_| next(span) as i32).collect();
            // Malo „unazad“ daje duboka, a mnogo široka stabla.
            let back = [1, 3, 30][round % 3];
            check(&build(n, |i| values[i], |i| i - 1 - next(back.min(i))));
        }
    }
}
