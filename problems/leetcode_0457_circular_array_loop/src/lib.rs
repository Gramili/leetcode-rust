//! LeetCode 457: Circular Array Loop.
//! https://leetcode.com/problems/circular-array-loop/
//!
//! Niz je savijen u krug, a svaki broj kaže za koliko mesta i u kom smeru
//! se sa njega skače. Postoji li krug od bar dva mesta u kom su svi skokovi
//! istog smera? Mesta je od 1 do 5000, a skokovi su od -1000 do 1000, bez
//! nule.

pub mod from_each;
pub mod slow_fast;
pub mod tour_marks;

pub type Solution = fn(Vec<i32>) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("from_each", from_each::circular_array_loop),
    ("slow_fast", slow_fast::circular_array_loop),
    ("tour_marks", tour_marks::circular_array_loop),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec()), expected, "{name}: {nums:?}");
        }
    }

    /// Uzor: za svako mesto ceo put u spisak, dok se nešto ne ponovi. Krug
    /// je deo spiska od prvog pojavljivanja, i gleda se tek kad je ceo.
    fn by_paths(nums: &[i32]) -> bool {
        let n = nums.len() as i64;
        (0..nums.len()).any(|start| {
            let mut path = vec![start];
            loop {
                let at = path[path.len() - 1];
                let to = (((at as i64 + i64::from(nums[at])) % n + n) % n) as usize;
                if let Some(first) = path.iter().position(|x| *x == to) {
                    let cycle = &path[first..];
                    let forward = cycle.iter().filter(|i| nums[**i] > 0).count();
                    return cycle.len() > 1 && (forward == 0 || forward == cycle.len());
                }
                path.push(to);
            }
        })
    }

    #[test]
    fn leetcode_examples() {
        check(&[2, -1, 1, 2, 2], true);
        check(&[-1, -2, -3, -4, -5, 6], false);
        check(&[1, -1, 5, 1, 4], true);
        // iz starije verzije zadatka
        check(&[-1, 2], false);
        check(&[-2, 1, -1, -2, -2], false);
    }

    #[test]
    fn short_and_long_steps() {
        check(&[1], false);
        check(&[-1000], false);
        check(&[1, 1], true);
        check(&[2, 2], false);
        check(&[-1, -1], true);
        check(&[1, -1], false);
        // korak duži od niza: 1000 mod 3 je 1, a -1000 mod 3 je 2
        check(&[1000, 1000, 1000], true);
        check(&[-1000, -1000, -1000], true);
        check(&[999, 999, 999], false);
        // -4 od mesta 0 je mesto 1, a -2 od mesta 1 je mesto 4
        check(&[-4, -2, 5, 5, -4], true);
    }

    /// Put prvo uđe u već odbačen deo, a krug je na drugom mestu.
    #[test]
    fn dead_part_does_not_hide_a_cycle() {
        check(
            &[1, 1, -1, 1, -1, 1, -1, -2, -2],
            by_paths(&[1, 1, -1, 1, -1, 1, -1, -2, -2]),
        );
        check(&[1, 4, 4, 3, 1], by_paths(&[1, 4, 4, 3, 1]));
        // 0 -> 1 -> 2 staje na okretu; krug unazad je 2 -> 4 -> 2
        check(&[1, 1, -3, 5, -2], true);
    }

    #[test]
    fn longest() {
        check(&[1; 5000], true);
        check(&[-1; 5000], true);
        check(&[1000; 5000], true);
        check(&[-1000; 5000], true);
        // lanac do okreta na poslednjem mestu
        let mut chain = vec![1; 5000];
        chain[4999] = -1;
        check(&chain, false);
        let turns: Vec<i32> = (0..5000).map(|i| 1 - 2 * (i % 2)).collect();
        check(&turns, false);
    }

    /// Svi nizovi do pet mesta, sa skokovima koji prelaze i dužinu.
    #[test]
    fn all_small() {
        for n in 1..=5_u32 {
            for code in 0..12_u32.pow(n) {
                let digit = |i| (code / 12_u32.pow(i) % 12) as i32;
                let nums: Vec<i32> = (0..n)
                    .map(|i| {
                        if digit(i) < 6 {
                            digit(i) - 6
                        } else {
                            digit(i) - 5
                        }
                    })
                    .collect();
                check(&nums, by_paths(&nums));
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
        for round in 0..20_000 {
            let n = 1 + below(40) as usize;
            let top = if round % 4 == 0 { 1000 } else { 1 + below(8) };
            let nums: Vec<i32> = (0..n)
                .map(|_| {
                    let step = 1 + below(top) as i32;
                    if below(2) == 0 { step } else { -step }
                })
                .collect();
            check(&nums, by_paths(&nums));
        }
    }
}
