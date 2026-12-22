//! LeetCode 31: Next Permutation.
//! https://leetcode.com/problems/next-permutation/
//!
//! Brojeve u nizu `nums` preuredi u sledeći redosled po rečničkom poretku.
//! Ako je to bio poslednji, vrati prvi, dakle rastuće sortiran niz.
//! Zadatak traži izmenu u mestu, sa O(1) dodatne memorije.

// Potpis sa `&mut Vec` propisuje LeetCode, i kad bi isečak bio dovoljan.
#![allow(clippy::ptr_arg)]

pub mod all_orders;
pub mod place_by_place;
pub mod reverse_tail;
pub mod tail_counts;

pub type Solver = fn(&mut Vec<i32>);

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("all_orders", all_orders::next_permutation),
    ("place_by_place", place_by_place::next_permutation),
    ("tail_counts", tail_counts::next_permutation),
    ("reverse_tail", reverse_tail::next_permutation),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            // Gruba sila za duže nizove traje predugo.
            if name == "all_orders" && nums.len() > 8 {
                continue;
            }
            let mut copy = nums.to_vec();
            solve(&mut copy);
            assert_eq!(copy, expected, "{name}: {nums:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 3], &[1, 3, 2]);
        check(&[3, 2, 1], &[1, 2, 3]);
        check(&[1, 1, 5], &[1, 5, 1]);
    }

    #[test]
    fn single_and_equal() {
        check(&[7], &[7]);
        check(&[4, 4, 4, 4], &[4, 4, 4, 4]);
        check(&[0, 0, 1], &[0, 1, 0]);
    }

    /// Jednaki brojevi: zamena mora da bude sa strogo većim, i to sa
    /// poslednjim takvim, inače rep posle obrtanja ne bi bio sortiran.
    #[test]
    fn equal_values_around_the_pivot() {
        check(&[2, 3, 3, 2, 1], &[3, 1, 2, 2, 3]);
        check(&[1, 5, 1], &[5, 1, 1]);
        check(&[2, 2, 7, 7, 2, 0], &[2, 7, 0, 2, 2, 7]);
    }

    #[test]
    fn limits() {
        check(&[0, 100], &[100, 0]);
        check(&[100, 0], &[0, 100]);
        let mut down: Vec<i32> = (0..100).rev().collect();
        let up: Vec<i32> = (0..100).collect();
        check(&down, &up);
        // Ispred svega još jedan mali broj: menja se ceo niz.
        down.insert(0, 50);
        down.pop();
        let mut expected = vec![51];
        expected.extend((1..=50).chain([50]).chain(52..100));
        check(&down, &expected);
    }

    /// Svi različiti redosledi napravljeni ubacivanjem, pa sortirani. Svaki
    /// mora da se preslika u sledeći, a poslednji u prvi.
    #[test]
    fn full_circle() {
        let inputs: [&[i32]; 6] = [
            &[1],
            &[1, 2],
            &[0, 1, 2, 3, 4],
            &[1, 1, 2, 2, 3],
            &[5, 5, 5, 9],
            &[0, 0, 1, 1, 1, 2],
        ];
        for values in inputs {
            let mut orders: Vec<Vec<i32>> = vec![vec![]];
            for &value in values {
                let mut longer = Vec::new();
                for order in &orders {
                    for at in 0..=order.len() {
                        let mut copy = order.clone();
                        copy.insert(at, value);
                        longer.push(copy);
                    }
                }
                orders = longer;
            }
            orders.sort_unstable();
            orders.dedup();
            for (i, order) in orders.iter().enumerate() {
                check(order, &orders[(i + 1) % orders.len()]);
            }
        }
    }
}
