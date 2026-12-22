//! LeetCode 274: H-Index.
//! https://leetcode.com/problems/h-index/
//!
//! Dat je broj citata za svaki rad. H-indeks je najveće h za koje postoji
//! bar h radova sa bar h citata. Radova je od 1 do 5000, a citata od 0 do
//! 1000 po radu.

pub mod brute_force;
pub mod counting;
pub mod select;
pub mod sort;

pub type Solver = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::h_index),
    ("sort", sort::h_index),
    ("select", select::h_index),
    ("counting", counting::h_index),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(citations: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            let got = solve(citations.to_vec());
            assert_eq!(got, expected, "{name}: {citations:?}");
        }
    }

    /// Doslovno po definiciji, od najmanjeg h.
    fn by_definition(citations: &[i32]) -> i32 {
        let holds = |h: &i32| citations.iter().filter(|c| *c >= h).count() as i32 >= *h;
        (0..=citations.len() as i32).filter(holds).max().unwrap()
    }

    #[test]
    fn leetcode_examples() {
        check(&[3, 0, 6, 1, 5], 3);
        check(&[1, 3, 1], 1);
    }

    #[test]
    fn borders() {
        check(&[0], 0);
        check(&[1], 1);
        check(&[1000], 1);
        check(&[0, 0, 0], 0);
        check(&[1000, 1000, 1000], 3);
        // h ne mora da bude nijedan od brojeva citata.
        check(&[9, 9, 9, 1], 3);
        check(&[4, 4, 4, 4], 4);
        check(&[4, 4, 4, 4, 4], 4);
        check(&[5, 4, 4, 4, 4], 4);
        check(&[1, 1, 1, 1], 1);
        // Početni primer sa stranice.
        check(&[4, 0, 9, 3, 6, 1, 5], 4);
    }

    /// Svi nizovi do šest radova sa najviše sedam citata.
    #[test]
    fn all_small() {
        for n in 1..=6_u32 {
            for code in 0..8_i32.pow(n) {
                let list: Vec<i32> = (0..n).map(|i| code / 8_i32.pow(i) % 8).collect();
                check(&list, by_definition(&list));
            }
        }
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..3_000 {
            let (n, top) = (1 + below(60), 1 + below(90));
            let list: Vec<i32> = (0..n).map(|_| below(top) as i32).collect();
            check(&list, by_definition(&list));
        }
    }

    #[test]
    fn largest() {
        check(&[1000; 5000], 1000);
        check(&[0; 5000], 0);
        let mixed: Vec<i32> = (0..5000).map(|i| i * 7919 % 1001).collect();
        check(&mixed, by_definition(&mixed));
    }
}
