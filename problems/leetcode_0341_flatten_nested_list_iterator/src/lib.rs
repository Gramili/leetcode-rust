//! LeetCode 341: Flatten Nested List Iterator.
//! https://leetcode.com/problems/flatten-nested-list-iterator/
//!
//! Napravi `NestedIterator` nad spiskom u kom je svaka stavka broj ili opet
//! takav spisak. `next()` vraća brojeve redom kojim su zapisani, a
//! `has_next()` kaže da li ih još ima. Spoljni spisak ima od 1 do 500
//! stavki, a brojevi su od -10⁶ do 10⁶.
//!
//! Ovo je zadatak sa klasom: svako rešenje je struktura `NestedIterator`, a
//! `SOLUTIONS` za svaku daje funkciju koja uzme prvih `limit` brojeva.

pub mod flat_copy;
pub mod item_stack;
pub mod open_lists;

use leetcode_types::NestedInteger;

/// Napravi iterator, dopiši u niz prvih `limit` brojeva (ili sve, ako ih
/// je manje), i odbaci iterator.
pub type Runner = fn(Vec<NestedInteger>, usize, &mut Vec<i32>);

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |items: Vec<NestedInteger>, limit: usize, out: &mut Vec<i32>| {
            #[allow(unused_mut)]
            let mut iterator = $module::NestedIterator::new(items);
            for _ in 0..limit {
                if !iterator.has_next() {
                    break;
                }
                out.push(iterator.next());
            }
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 3] = [
    ("flat_copy", runner!(flat_copy)),
    ("item_stack", runner!(item_stack)),
    ("open_lists", runner!(open_lists)),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{nested_from, nested_to_string};

    /// Uzor koji strukturu i ne vidi: brojevi iz zapisa, bez zagrada.
    fn from_text(text: &str) -> Vec<i32> {
        text.split(['[', ']', ','])
            .filter(|part| !part.is_empty())
            .map(|part| part.parse().unwrap())
            .collect()
    }

    fn check(text: &str, limit: usize) {
        let mut expected = from_text(text);
        expected.truncate(limit);
        for (name, run) in SOLUTIONS {
            let mut out = Vec::new();
            run(nested_from(text), limit, &mut out);
            assert_eq!(out, expected, "{name}: {text}, prvih {limit}");
        }
    }

    macro_rules! for_each_class {
        ($test:ident) => {
            $test!(flat_copy);
            $test!(item_stack);
            $test!(open_lists);
        };
    }

    #[test]
    fn leetcode_examples() {
        assert_eq!(from_text("[[1,1],2,[1,1]]"), [1, 1, 2, 1, 1]);
        check("[[1,1],2,[1,1]]", 9);
        assert_eq!(from_text("[1,[4,[6]]]"), [1, 4, 6]);
        check("[1,[4,[6]]]", 9);
    }

    /// Prazni spiskovi na početku, u sredini, na kraju i u dubini.
    #[test]
    fn empty_lists() {
        check("[]", 5);
        check("[[]]", 5);
        check("[[],[[]],[[],[[]]]]", 5);
        check("[[[]],0]", 5);
        check("[0,[[],[]]]", 5);
        check("[[],1,[[],[2,[]]],[],-3,[[[]]]]", 9);
    }

    /// has_next ne troši ništa, i posle kraja ostaje false.
    #[test]
    fn has_next_is_repeatable() {
        macro_rules! calls {
            ($module:ident) => {{
                let items = nested_from("[[],[[-1000000]],[[]]]");
                #[allow(unused_mut)]
                let mut iterator = $module::NestedIterator::new(items);
                for _ in 0..3 {
                    assert!(iterator.has_next());
                }
                assert_eq!(iterator.next(), -1_000_000);
                for _ in 0..3 {
                    assert!(!iterator.has_next());
                }
            }};
        }
        for_each_class!(calls);
    }

    /// next bez has_next pre njega mora da radi isto.
    #[test]
    fn next_alone() {
        macro_rules! calls {
            ($module:ident) => {{
                let items = nested_from("[[],[4,[[]]],[[],5],6]");
                let mut iterator = $module::NestedIterator::new(items);
                let got = [iterator.next(), iterator.next(), iterator.next()];
                assert_eq!(got, [4, 5, 6]);
                assert!(!iterator.has_next());
            }};
        }
        for_each_class!(calls);
    }

    #[test]
    fn largest() {
        let wide = format!("[{}]", vec!["1000000"; 500].join(","));
        check(&wide, 500);
        // 500 stavki, a svaka je lanac od 50 spiskova sa brojem na dnu
        let chain = format!("{}-7{}", "[".repeat(50), "]".repeat(50));
        check(&format!("[{}]", vec![chain; 500].join(",")), 501);
    }

    /// Bez rekurzije: dubina 100.000 na običnom stack-u. Kad se pročita sve,
    /// spisak je već rastavljen, pa ni oslobađanje nije rekurzivno.
    #[test]
    fn very_deep() {
        let build = || {
            let one = vec![NestedInteger::Int(1)];
            (0..100_000).fold(one, |inner, _| {
                vec![NestedInteger::Int(0), NestedInteger::List(inner)]
            })
        };
        for name in ["item_stack", "open_lists"] {
            let run = SOLUTIONS.iter().find(|s| s.0 == name).unwrap().1;
            let mut out = Vec::new();
            run(build(), usize::MAX, &mut out);
            assert_eq!(out.len(), 100_001, "{name}");
            assert_eq!(out[99_999..], [0, 1], "{name}");
        }
    }

    /// Veličine sa stranice.
    #[test]
    fn sizes() {
        assert_eq!(size_of::<NestedInteger>(), 24);
        assert_eq!(size_of::<std::vec::IntoIter<NestedInteger>>(), 32);
        assert_eq!(size_of::<open_lists::NestedIterator>(), 64);
    }

    #[test]
    fn random_and_early_stop() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        fn grow(depth: usize, next: &mut impl FnMut(usize) -> usize) -> NestedInteger {
            if depth == 0 || next(3) == 0 {
                return NestedInteger::Int(next(2_000_001) as i32 - 1_000_000);
            }
            NestedInteger::List((0..next(5)).map(|_| grow(depth - 1, next)).collect())
        }
        for _ in 0..5_000 {
            let items = (0..1 + next(6)).map(|_| grow(6, &mut next)).collect();
            let text = nested_to_string(&NestedInteger::List(items));
            let n = from_text(&text).len();
            for limit in [0, next(n + 1), n, n + 3] {
                check(&text, limit);
            }
        }
    }
}
