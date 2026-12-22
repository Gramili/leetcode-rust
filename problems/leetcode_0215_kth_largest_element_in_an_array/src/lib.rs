//! LeetCode 215: Kth Largest Element in an Array.
//! https://leetcode.com/problems/kth-largest-element-in-an-array/
//!
//! Vrati k-ti najveći element niza. Jednaki se broje svaki posebno, pa je to
//! k-ti po redu u uređenom nizu, a ne k-ta različita vrednost. Niz ima od 1
//! do 10⁵ brojeva od −10⁴ do 10⁴, a k je od 1 do dužine niza. Uz zadatak
//! stoji i pitanje: možeš li bez sortiranja?

pub mod counting;
pub mod library;
pub mod min_heap;
pub mod quickselect;
pub mod sorting;

pub type Solution = fn(Vec<i32>, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 5] = [
    ("sorting", sorting::find_kth_largest),
    ("min_heap", min_heap::find_kth_largest),
    ("quickselect", quickselect::find_kth_largest),
    ("counting", counting::find_kth_largest),
    ("library", library::find_kth_largest),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], k: usize, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(
                solve(nums.to_vec(), k as i32),
                expected,
                "{name}: k = {k}, {nums:?}"
            );
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[3, 2, 1, 5, 6, 4], 2, 5);
        check(&[3, 2, 3, 1, 2, 4, 5, 5, 6], 4, 4);
    }

    #[test]
    fn edges() {
        check(&[1], 1, 1);
        check(&[2, 1], 1, 2);
        check(&[2, 1], 2, 1);
        check(&[-10_000, 10_000], 1, 10_000);
        check(&[-10_000, 10_000], 2, -10_000);
        // Jednaki se broje svaki posebno: 4. najveći je 8, a ne 5.
        check(&[7, 3, 9, 5, 9, 1, 8, 5, 9, 2], 4, 8);
    }

    #[test]
    fn every_k_in_the_largest_inputs() {
        let n = 100_000;
        let up: Vec<i32> = (0..n).map(|i| i / 5 - 10_000).collect();
        let down: Vec<i32> = up.iter().rev().copied().collect();
        let same = vec![7; n as usize];
        for k in [1, 2, 50_000, 99_999, 100_000] {
            check(&up, k, up[up.len() - k]);
            check(&down, k, up[up.len() - k]);
            check(&same, k, 7);
        }
    }

    /// Po definiciji, bez uređivanja: strogo većih je manje od k, a onih
    /// koji su bar toliki ima bar k.
    #[test]
    fn random_against_definition() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut below = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for _ in 0..3_000 {
            let spread = [3, 20, 20_001][below(3)];
            let nums: Vec<i32> = (0..1 + below(60))
                .map(|_| (below(spread) as i32) - spread as i32 / 2)
                .collect();
            let k = 1 + below(nums.len());
            let is_kth = |v: i32| {
                let greater = nums.iter().filter(|&&x| x > v).count();
                let equal = nums.iter().filter(|&&x| x == v).count();
                greater < k && k <= greater + equal
            };
            let expected = nums.iter().copied().find(|&v| is_kth(v)).unwrap();
            check(&nums, k, expected);
        }
    }

    /// Koliko elemenata ukupno pogleda izbor čiji je pivot uvek poslednji.
    /// `three_way` kaže da li se jednaki pivotu izdvajaju u svoju grupu.
    fn looked_at(mut v: Vec<i32>, k: usize, three_way: bool) -> usize {
        let (target, mut from, mut to, mut seen) = (v.len() - k, 0, v.len(), 0);
        loop {
            seen += to - from;
            let pivot = v[to - 1];
            let mut less = from;
            for i in from..to {
                if v[i] < pivot {
                    v.swap(less, i);
                    less += 1;
                }
            }
            let pivot_at = v[less..to].iter().position(|&x| x == pivot).unwrap();
            v.swap(less, less + pivot_at);
            let mut more = less + 1;
            if three_way {
                for i in less + 1..to {
                    if v[i] == pivot {
                        v.swap(more, i);
                        more += 1;
                    }
                }
            }
            if target < less {
                to = less;
            } else if target >= more {
                from = more;
            } else {
                return seen;
            }
        }
    }

    /// Brojke koje stranica navodi uz zamke.
    #[test]
    fn bad_pivot_and_equal_values_are_quadratic() {
        let sorted: Vec<i32> = (0..1_000).collect();
        assert_eq!(looked_at(sorted.clone(), 1_000, true), 500_500);
        assert_eq!(looked_at(sorted, 500, true), 375_250);
        let same = vec![7; 1_000];
        assert_eq!(looked_at(same.clone(), 1, false), 500_500);
        assert_eq!(looked_at(same, 1, true), 1_000);
    }
}
