//! LeetCode 275: H-Index II.
//! https://leetcode.com/problems/h-index-ii/
//!
//! Isti h-indeks kao u zadatku 274, ali su citati već uređeni rastuće, a
//! vreme mora da bude O(log n). Radova je od 1 do 10⁵, a citata od 0 do
//! 1000 po radu, pa ni h ne može da pređe 1000.

pub mod from_end;
pub mod gallop;
pub mod halving;

pub type Solver = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("from_end", from_end::h_index),
    ("halving", halving::h_index),
    ("gallop", gallop::h_index),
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
        check(&[0, 1, 3, 5, 6], 3);
        check(&[1, 2, 100], 2);
    }

    #[test]
    fn borders() {
        check(&[0], 0);
        check(&[1], 1);
        check(&[1000], 1);
        check(&[0, 0, 0], 0);
        check(&[1000, 1000, 1000], 3);
        // h ne mora da bude nijedan od brojeva citata.
        check(&[1, 9, 9, 9], 3);
        check(&[4, 4, 4, 4], 4);
        check(&[4, 4, 4, 4, 4], 4);
        check(&[1, 1, 1, 1], 1);
        // Početni primer sa stranice.
        check(&[0, 1, 1, 2, 3, 5, 7, 8, 9], 4);
    }

    /// Svi uređeni nizovi do šest radova sa najviše sedam citata.
    #[test]
    fn all_small() {
        for n in 1..=6_u32 {
            for code in 0..8_i32.pow(n) {
                let list: Vec<i32> = (0..n).map(|i| code / 8_i32.pow(i) % 8).collect();
                if list.is_sorted() {
                    check(&list, by_definition(&list));
                }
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
            let (n, top) = (1 + below(150), 1 + below(200));
            let mut list: Vec<i32> = (0..n).map(|_| below(top) as i32).collect();
            list.sort_unstable();
            check(&list, by_definition(&list));
        }
    }

    /// Najduži niz, za svako moguće h.
    #[test]
    fn largest() {
        for h in 0..=1_000 {
            let mut list = vec![0; 100_000 - h];
            list.resize(100_000, 1_000);
            check(&list, h as i32);
        }
    }
}
