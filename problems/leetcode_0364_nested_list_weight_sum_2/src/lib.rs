//! LeetCode 364: Nested List Weight Sum II.
//! https://leetcode.com/problems/nested-list-weight-sum-ii/
//!
//! Spisak ima brojeve i druge spiskove, bilo koliko duboko. Najdublji brojevi
//! vrede jedan put, a svaki nivo iznad njih po jedan više. Vrati zbir brojeva
//! pomnoženih tom težinom. Spoljni spisak ima od 1 do 50 stavki, brojevi su od
//! -100 do 100, a najveća dubina je najviše 50.
//!
//! Najveća dubina je najveća dubina nekog **broja**. Prazan spisak je ne menja.

pub mod levels;
pub mod one_pass;
pub mod two_passes;

use leetcode_types::NestedInteger;

pub type Solver = fn(Vec<NestedInteger>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("two_passes", two_passes::depth_sum_inverse),
    ("levels", levels::depth_sum_inverse),
    ("one_pass", one_pass::depth_sum_inverse),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{nested_from, nested_to_string};

    /// Uzor koji strukturu i ne vidi: dubina je broj otvorenih zagrada.
    fn from_text(text: &str) -> i32 {
        let mut depth = 0;
        let mut numbers = Vec::new();
        let spaced = text
            .replace('[', " [ ")
            .replace(']', " ] ")
            .replace(',', " ");
        for word in spaced.split_whitespace() {
            match word {
                "[" => depth += 1,
                "]" => depth -= 1,
                number => numbers.push((number.parse::<i32>().unwrap(), depth)),
            }
        }
        let most = numbers.iter().map(|&(_, depth)| depth).max().unwrap_or(0);
        numbers.iter().map(|&(x, d)| x * (most - d + 1)).sum()
    }

    fn check(text: &str, expected: i32) {
        assert_eq!(from_text(text), expected, "uzor: {text}");
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nested_from(text)), expected, "{name}: {text}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check("[[1,1],2,[1,1]]", 8);
        check("[1,[4,[6]]]", 17);
    }

    #[test]
    fn small_cases() {
        check("[7]", 7);
        check("[0]", 0);
        // jedini broj je i najdublji, ma koliko duboko bio
        check("[[[7]]]", 7);
        check("[-100,100]", 0);
        check("[1,[-2]]", 0);
        check("[[[5]],1,2]", 14);
    }

    /// Prazni spiskovi ne ulaze u najveću dubinu.
    #[test]
    fn empty_lists() {
        check("[3,[]]", 3);
        check("[3,[[]]]", 3);
        check("[3,[[],[[]]],[4]]", 10);
        check("[[],[[]]]", 0);
        check("[]", 0);
        // nivo bez brojeva se ipak računa kad ispod njega ima broja
        check("[3,[[4]]]", 13);
        check("[3,[[[[4]]],[]]]", 19);
        check("[3,[[4,[[]]]]]", 13);
    }

    /// Dubina 50 i 50 stavki u spoljnom spisku.
    #[test]
    fn largest_allowed() {
        let one = format!("{}-100{}", "[".repeat(49), "]".repeat(49));
        let wide = format!("[{},100]", vec![one; 49].join(","));
        check(&wide, 100 * 50 - 49 * 100);
        // po jedan broj na svakoj dubini: 100 · (50 + 49 + ... + 1)
        let stairs = (1..50).fold("[100]".to_string(), |inner, _| format!("[100,{inner}]"));
        check(&stairs, 100 * 1_275);
    }

    /// Nivo po nivo rastavlja spisak u petlji, pa mu ni dubina 100.000 ne
    /// smeta.
    #[test]
    fn far_deeper_than_allowed() {
        let one = NestedInteger::Int(1);
        let deep = (1..100_000).fold(vec![one], |inner, _| vec![NestedInteger::List(inner)]);
        assert_eq!(levels::depth_sum_inverse(deep), 1);
    }

    #[test]
    fn random_lists() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        fn grow(depth: usize, next: &mut impl FnMut(usize) -> usize) -> NestedInteger {
            if depth == 0 || next(3) == 0 {
                return NestedInteger::Int(next(201) as i32 - 100);
            }
            NestedInteger::List((0..next(4)).map(|_| grow(depth - 1, next)).collect())
        }
        for _ in 0..5_000 {
            let items = (0..1 + next(6)).map(|_| grow(6, &mut next)).collect();
            let text = nested_to_string(&NestedInteger::List(items));
            check(&text, from_text(&text));
        }
    }
}
