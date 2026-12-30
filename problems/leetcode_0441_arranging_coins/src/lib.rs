//! LeetCode 441: Arranging Coins.
//! https://leetcode.com/problems/arranging-coins/
//!
//! Od n novčića se slažu stepenice: k-ti red ima tačno k novčića. Vrati
//! koliko redova može da bude puno. Važi 1 <= n <= 2^31 - 1.

pub mod binary_search;
pub mod formula;
pub mod newton;
pub mod rows;

pub type Solution = fn(i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("rows", rows::arrange_coins),
    ("binary_search", binary_search::arrange_coins),
    ("newton", newton::arrange_coins),
    ("formula", formula::arrange_coins),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Uz spora rešenja: ređanje red po red se zove samo gde ne traje dugo.
    const FAST: [(&str, Solution); 3] = [SOLUTIONS[1], SOLUTIONS[2], SOLUTIONS[3]];

    fn coins(k: i64) -> i64 {
        k * (k + 1) / 2
    }

    fn check(n: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(n), expected, "{name}: {n}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(5, 2);
        check(8, 3);
    }

    #[test]
    fn borders() {
        check(1, 1);
        check(2, 1);
        check(3, 2);
        check(14, 4);
        check(15, 5);
        // najveći dozvoljen broj, i poslednja puna stepenica ispod njega
        check(i32::MAX, 65_535);
        check(2_147_450_880, 65_535);
        check(2_147_450_879, 65_534);
        // prvi k čiji proizvod k · (k + 1) ne staje u i32
        check(1_073_767_311, 46_341);
        check(1_073_767_310, 46_340);
    }

    /// Odgovor se menja samo na granicama k(k + 1)/2, i nijedno rešenje ne
    /// opada sa n. Zato tačne sve granice i njihovi prethodnici znače da je
    /// tačan svaki n od 1 do 2^31 - 1.
    #[test]
    fn every_boundary() {
        for k in 1..=65_535_i32 {
            let full = i32::try_from(coins(k.into())).unwrap();
            for (name, solve) in FAST {
                assert_eq!(solve(full), k, "{name}: {full}");
                if k > 1 {
                    assert_eq!(solve(full - 1), k - 1, "{name}: {full} - 1");
                }
            }
        }
        assert!(coins(65_536) > i64::from(i32::MAX));
    }

    #[test]
    fn small_and_random() {
        let mut row = 1;
        for n in 1..=20_000 {
            while coins(i64::from(row) + 1) <= i64::from(n) {
                row += 1;
            }
            check(n, row);
        }
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for _ in 0..3_000 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            let n = (state >> 33).max(1) as i32;
            let k = binary_search::arrange_coins(n);
            assert!(coins(k.into()) <= n.into() && coins(i64::from(k) + 1) > n.into());
            check(n, k);
        }
    }

    /// Tvrdnje sa stranice: gde kraći tipovi greše, a gde i f64.
    #[test]
    fn where_rounding_and_overflow_begin() {
        let single = |n: i32| (((8.0 * n as f32 + 1.0).sqrt() - 1.0) / 2.0) as i32;
        let first = (1..).find(|&n| single(n) != formula::arrange_coins(n));
        let n = first.unwrap();
        println!(
            "f32 prvi put greši za {n}: {} umesto {}",
            single(n),
            formula::arrange_coins(n)
        );

        // f64 nad u64: prva granica na kojoj n - 1 dobije red viška
        let double = |n: u64| (((8.0 * n as f64 + 1.0).sqrt() - 1.0) / 2.0) as u64;
        let wrong = (1..200_000_000_u64).find(|&k| double(k * (k + 1) / 2 - 1) != k - 1);
        let k = wrong.unwrap();
        println!("f64 prvi put greši za k = {k}, n = {}", k * (k + 1) / 2 - 1);

        assert!(46_340_i32.checked_mul(46_341).is_some());
        assert!(46_341_i32.checked_mul(46_342).is_none());
        assert!(268_435_455_i32.checked_mul(8).is_some());
        assert!(268_435_456_i32.checked_mul(8).is_none());
    }
}
