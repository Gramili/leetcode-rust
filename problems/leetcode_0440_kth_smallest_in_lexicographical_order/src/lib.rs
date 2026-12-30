//! LeetCode 440: K-th Smallest in Lexicographical Order.
//! https://leetcode.com/problems/k-th-smallest-in-lexicographical-order/
//!
//! Brojevi od 1 do n su poređani kao reči u rečniku. Vrati onaj na k-tom
//! mestu, brojano od jedan. Važi 1 ≤ k ≤ n ≤ 10^9.

pub mod digit_by_digit;
pub mod skip_branches;
pub mod walk;

pub type Solution = fn(i32, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("walk", walk::find_kth_number),
    ("skip_branches", skip_branches::find_kth_number),
    ("digit_by_digit", digit_by_digit::find_kth_number),
];

#[cfg(test)]
mod tests {
    use super::*;

    const TOP: i32 = 1_000_000_000;

    fn check(n: i32, k: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(n, k), expected, "{name}: n = {n}, k = {k}");
        }
    }

    /// Bez hoda od početka, za velike k.
    fn check_fast(n: i32, k: i32, expected: i32) {
        for (name, solve) in &SOLUTIONS[1..] {
            assert_eq!(solve(n, k), expected, "{name}: n = {n}, k = {k}");
        }
    }

    /// Obrnuto pitanje: na kom je mestu x? Za svaku dužinu zapisa posebno
    /// se prebroje brojevi koji nisu iza njega.
    fn place_of(x: i32, n: i32) -> i32 {
        let (x, n) = (i64::from(x), i64::from(n));
        let digits = x.ilog10();
        let mut place = 0;
        for length in 0..=n.ilog10() {
            let first = 10_i64.pow(length);
            // kraći: do početka broja x; duži: samo oni pre x00...0
            let last = if length <= digits {
                x / 10_i64.pow(digits - length)
            } else {
                x * 10_i64.pow(length - digits) - 1
            };
            place += last.min(n) - first + 1;
        }
        place as i32
    }

    #[test]
    fn leetcode_examples() {
        check(13, 2, 10);
        check(1, 1, 1);
    }

    #[test]
    fn against_sorted_texts() {
        for n in 1..=400 {
            let mut texts: Vec<String> = (1..=n).map(|x| x.to_string()).collect();
            texts.sort_unstable();
            for (k, text) in (1..).zip(&texts) {
                check(n, k, text.parse().unwrap());
            }
        }
    }

    /// Oko stepena desetice se menja broj nivoa.
    #[test]
    fn around_powers_of_ten() {
        for power in [1_000, 10_000] {
            for n in power - 2..=power + 2 {
                let mut texts: Vec<String> = (1..=n).map(|x| x.to_string()).collect();
                texts.sort_unstable();
                for (k, text) in (1..).zip(&texts) {
                    check_fast(n, k, text.parse().unwrap());
                }
            }
        }
    }

    /// Najveće n: k = 2 već množi do milijarde, a grana broja 1 na
    /// poslednjem nivou ima samo jedan broj, samo n.
    #[test]
    fn largest() {
        let start = [
            1,
            10,
            100,
            1_000,
            10_000,
            100_000,
            1_000_000,
            10_000_000,
            100_000_000,
            1_000_000_000,
            100_000_001,
        ];
        for (k, x) in (1..).zip(start) {
            check(TOP, k, x);
        }
        check_fast(TOP, TOP, 999_999_999);
        check_fast(TOP - 1, TOP - 1, 999_999_999);
        // prvih 111.111.112 su jedinica i sve ispod nje
        check_fast(TOP, 111_111_112, 199_999_999);
        check_fast(TOP, 111_111_113, 2);
    }

    /// Mesto dobijenog broja, izračunato drugim putem, mora da bude k.
    #[test]
    fn random_places() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: i32| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as i32
        };
        for round in 0..200_000 {
            // svaka dužina broja n podjednako često
            let n = 1 + below(10_i32.pow(1 + round % 9));
            let k = 1 + below(n);
            for (name, solve) in &SOLUTIONS[1..] {
                let x = solve(n, k);
                assert!((1..=n).contains(&x), "{name}: n = {n}, k = {k}");
                assert_eq!(place_of(x, n), k, "{name}: n = {n}, k = {k}");
            }
        }
    }

    /// Primer sa stranice: pet milijardi u 32 bita ispadne manje od n.
    #[test]
    fn wrapped_product_looks_small() {
        assert_eq!(500_000_000_i32.wrapping_mul(10), 705_032_704);
        assert_eq!(500_000_000_u32.wrapping_mul(10), 705_032_704);
    }

    /// Hod do kraja, za veliko n i malo k i obrnuto.
    #[test]
    fn long_walk() {
        for (n, k) in [(TOP, 300_000), (777_777, 777_777), (1_234_567, 1_000_000)] {
            check(n, k, skip_branches::find_kth_number(n, k));
        }
    }

    /// Tvrdnja sa stranice: preskakanje na jednom nivou broji najviše deset
    /// grana. Brojač ide istim koracima kao `skip_branches`.
    #[test]
    fn few_branches() {
        fn branches(n: i64, k: i64) -> u32 {
            let (mut x, mut left, mut count) = (1_i64, k - 1, 0);
            while left > 0 {
                count += 1;
                let (mut from, mut to, mut size) = (x, x + 1, 0);
                while from <= n {
                    size += to.min(n + 1) - from;
                    from *= 10;
                    to *= 10;
                }
                if size <= left {
                    left -= size;
                    x += 1;
                } else {
                    left -= 1;
                    x *= 10;
                }
            }
            count
        }
        assert_eq!(branches(i64::from(TOP), i64::from(TOP)), 88);
        let most = (1..=20_000).map(|k| branches(20_000, k)).max();
        assert!(most.unwrap() <= 5 * 10);
    }
}
