//! LeetCode 264: Ugly Number II.
//! https://leetcode.com/problems/ugly-number-ii/
//!
//! Ružan je pozitivan ceo broj čiji su prosti činioci samo 2, 3 i 5. Vrati
//! n-ti po veličini, a prvi je 1. Dozvoljeno je n od 1 do 1690.

pub mod check_each;
pub mod count;
pub mod heap;
pub mod three_pointers;

pub type Solver = fn(i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("check_each", check_each::nth_ugly_number),
    ("heap", heap::nth_ugly_number),
    ("count", count::nth_ugly_number),
    ("three_pointers", three_pointers::nth_ugly_number),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Uzor: svi proizvodi stepena koji staju u i32, pa sortiranje.
    fn all_ugly() -> Vec<i32> {
        let mut found = Vec::new();
        for a in 0..31 {
            for b in 0..20 {
                for c in 0..14 {
                    let product = 2_i128.pow(a) * 3_i128.pow(b) * 5_i128.pow(c);
                    found.extend(i32::try_from(product));
                }
            }
        }
        found.sort_unstable();
        found
    }

    fn check(n: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            // hiljaditi je preko 51 milion, a toliko provera je u testu sporo
            if name == "check_each" && n > 500 {
                continue;
            }
            assert_eq!(solve(n), expected, "{name}: {n}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(10, 12);
        check(1, 1);
    }

    /// Mesta oko brojeva koji stižu iz dva ili tri pokazivača.
    #[test]
    fn numbers_reached_twice() {
        check(6, 6); // 2 · 3 = 3 · 2
        check(7, 8); // da je 6 upisan dvaput, ovde bi opet bilo 6
        check(9, 10);
        check(18, 30); // 2 · 15 = 3 · 10 = 5 · 6
        check(19, 32);
    }

    #[test]
    fn known_values() {
        check(100, 1_536);
        check(500, 937_500);
        check(1_000, 51_200_000);
        check(1_690, 2_123_366_400);
    }

    /// Sva dozvoljena n, i to u razvojnoj verziji, koja hvata prelivanje.
    #[test]
    fn every_allowed_n() {
        for (i, &x) in all_ugly().iter().take(1_690).enumerate() {
            let n = i as i32 + 1;
            assert_eq!(heap::nth_ugly_number(n), x, "heap: {n}");
            assert_eq!(count::nth_ugly_number(n), x, "count: {n}");
            assert_eq!(three_pointers::nth_ugly_number(n), x, "pokazivači: {n}");
            if n <= 200 {
                assert_eq!(check_each::nth_ugly_number(n), x, "check_each: {n}");
            }
        }
    }

    /// Brojke koje se navode na stranici.
    #[test]
    fn facts_on_the_page() {
        let ugly = all_ugly();
        assert_eq!(ugly.len(), 1_691);
        // isti broj iz dva pokazivača: deljiv sa bar dva od tri činioca
        let first: Vec<i32> = ugly.iter().copied().take(1_690).collect();
        let shared = |x: &&i32| [2, 3, 5].iter().filter(|p| **x % **p == 0).count() > 1;
        assert_eq!(first.iter().filter(shared).count(), 1_627);
        assert_eq!(ugly[1_690], 2_125_764_000);
        // petostruki proizvod ne staje u i32, a hip ga pravi
        assert!(first.iter().any(|&x| x.checked_mul(5).is_none()));
    }
}
