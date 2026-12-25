//! LeetCode 339: Nested List Weight Sum.
//! https://leetcode.com/problems/nested-list-weight-sum/
//!
//! Spisak ima brojeve i druge spiskove, bilo koliko duboko. Dubina broja je u
//! koliko je spiskova, računajući i spoljni. Vrati zbir svih brojeva, svaki
//! pomnožen svojom dubinom. Spoljni spisak ima od 1 do 50 stavki, brojevi su
//! od -100 do 100, a najveća dubina je najviše 50.

pub mod levels;
pub mod open_lists;
pub mod recursion;

use leetcode_types::NestedInteger;

pub type Solver = fn(Vec<NestedInteger>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("levels", levels::depth_sum),
    ("open_lists", open_lists::depth_sum),
    ("recursion", recursion::depth_sum),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::{nested_from, nested_to_string};

    /// Uzor koji strukturu i ne vidi: dubina je broj otvorenih zagrada.
    fn from_text(text: &str) -> i32 {
        let (mut depth, mut sum) = (0, 0);
        let spaced = text
            .replace('[', " [ ")
            .replace(']', " ] ")
            .replace(',', " ");
        for word in spaced.split_whitespace() {
            match word {
                "[" => depth += 1,
                "]" => depth -= 1,
                number => sum += depth * number.parse::<i32>().unwrap(),
            }
        }
        sum
    }

    fn check(text: &str, expected: i32) {
        assert_eq!(from_text(text), expected, "uzor: {text}");
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nested_from(text)), expected, "{name}: {text}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check("[[1,1],2,[1,1]]", 10);
        check("[1,[4,[6]]]", 27);
        check("[0]", 0);
    }

    #[test]
    fn small_cases() {
        check("[7]", 7);
        check("[[7]]", 14);
        check("[-100,100]", 0);
        check("[-1,[1]]", 1);
        // prazan spisak ne donosi ništa, ma koliko bio duboko
        check("[[]]", 0);
        check("[[],[[]],3]", 3);
        check("[]", 0);
        // posle dubokog dela se vraća na plitak
        check("[[[5]],1,[[[]]],2]", 18);
    }

    /// Dubina 50 i 50 stavki u spoljnom spisku.
    #[test]
    fn largest_allowed() {
        let deep = format!("{}100{}", "[".repeat(50), "]".repeat(50));
        check(&deep, 5_000);
        let one = format!("{}-100{}", "[".repeat(49), "]".repeat(49));
        let wide = format!("[{}]", vec![one; 50].join(","));
        check(&wide, -250_000);
    }

    /// Bez rekurzije: 2.000 puta dublje od granice.
    #[test]
    fn far_deeper_than_allowed() {
        let n = 100_000;
        let build = move || {
            let one = NestedInteger::Int(1);
            (1..n).fold(vec![one], |inner, _| vec![NestedInteger::List(inner)])
        };
        assert_eq!(levels::depth_sum(build()), n);
        // open_lists samo pozajmljuje, pa se posle njega spisak oslobađa
        // rekurzivno. Zato dobija veći stack, a rešenje samo ga ne traži.
        let work = move || assert_eq!(open_lists::depth_sum(build()), n);
        let big = std::thread::Builder::new().stack_size(256 << 20);
        big.spawn(work).unwrap().join().unwrap();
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
            NestedInteger::List((0..next(5)).map(|_| grow(depth - 1, next)).collect())
        }
        for _ in 0..5_000 {
            let items = (0..1 + next(6)).map(|_| grow(6, &mut next)).collect();
            let text = nested_to_string(&NestedInteger::List(items));
            check(&text, from_text(&text));
        }
    }
}
