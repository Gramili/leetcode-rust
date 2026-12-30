//! LeetCode 493: Reverse Pairs.
//! https://leetcode.com/problems/reverse-pairs/
//!
//! Prebroj parove mesta i < j za koje važi nums[i] > 2 * nums[j]. Niz ima od
//! 1 do 5 * 10^4 brojeva, bilo kojih 32-bitnih.

pub mod brute_force;
pub mod fenwick;
pub mod merge_sort;
pub mod sorted_list;

pub type Solution = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("brute_force", brute_force::reverse_pairs),
    ("sorted_list", sorted_list::reverse_pairs),
    ("fenwick", fenwick::reverse_pairs),
    ("merge_sort", merge_sort::reverse_pairs),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec()), expected, "{name}: {nums:?}");
        }
    }

    /// Uzor drugim putem: ide zdesna i računa u 128 bita.
    fn expected(nums: &[i32]) -> i32 {
        let mut count = 0;
        for j in (0..nums.len()).rev() {
            let limit = i128::from(nums[j]) + i128::from(nums[j]);
            count += nums[..j].iter().filter(|&&x| i128::from(x) > limit).count();
        }
        count as i32
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 3, 2, 3, 1], 2);
        check(&[2, 4, 3, 5, 1], 3);
    }

    /// Primer sa stranice.
    #[test]
    fn page_example() {
        check(&[5, 2, 3, 1, -4, -3, 6, 2], 14);
    }

    #[test]
    fn borders() {
        check(&[], 0);
        check(&[1], 0);
        // tačno dvostruko nije dovoljno
        check(&[2, 1], 0);
        check(&[3, 1], 1);
        check(&[0; 9], 0);
        check(&[7; 9], 0);
    }

    /// Kod negativnih brojeva par postoji i kad levi nije veći.
    #[test]
    fn negative_numbers() {
        // jednaki: -1 > -2
        check(&[-1, -1], 1);
        check(&[-7; 9], 36);
        // levi manji od desnog: -5 > -8
        check(&[-5, -4], 1);
        // uređen niz, bez ijedne inverzije, a svi parovi važe
        check(&[-8, -7, -6, -5], 6);
        // levi tačno dvostruki
        check(&[-8, -4], 0);
        check(&[0, -1], 1);
        check(&[-1, 0], 0);
    }

    /// Dvostruka vrednost ne staje u 32 bita.
    #[test]
    fn doubling_overflows() {
        let (low, high) = (i32::MIN, i32::MAX);
        check(&[high, high], 0);
        check(&[low, low], 1);
        check(&[low, high], 0);
        check(&[high, low], 1);
        let half = 1 << 30;
        check(&[high, half], 0);
        check(&[high, half - 1], 1);
        check(&[low, -half], 0);
        check(&[low, -half - 1], 1);
        check(&[high, high, high, low, low, low], 12);
    }

    /// Zamke sa stranice: množenje koje se prelije, i ono koje stane na
    /// najmanjem broju.
    #[test]
    fn shortcuts_are_wrong() {
        let wrapping = |x: i32, y: i32| x > y.wrapping_mul(2);
        let saturating = |x: i32, y: i32| x > y.saturating_mul(2);
        let right = |x: i32, y: i32| i64::from(x) > 2 * i64::from(y);
        assert!(wrapping(1, 1 << 30) && !right(1, 1 << 30));
        assert!(!saturating(i32::MIN, i32::MIN) && right(i32::MIN, i32::MIN));
        // polovina umesto dvostrukog: deljenje odseca ka nuli
        assert!(3 / 2 <= 1 && right(3, 1));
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
            let top = [2, 8, 1_000, 1 << 31][round % 4];
            // pola krugova bez pozitivnih, da jednaki i manji učestvuju
            let shift = if round % 8 < 4 { top } else { 2 * top - 1 };
            let nums: Vec<i32> = (0..1 + round % 40)
                .map(|_| (below(2 * top) as i64 - shift as i64).max(-(1 << 31)) as i32)
                .collect();
            check(&nums, expected(&nums));
        }
    }

    /// Najduži niz; i kad svi parovi važe, broj staje u i32.
    #[test]
    fn longest() {
        let n = 50_000;
        // n * (n - 1) / 2; sam proizvod pre deljenja ne staje
        let all = 1_249_975_000;
        let run = |nums: Vec<i32>, answer: Option<i32>| {
            let answer = answer.unwrap_or_else(|| merge_sort::reverse_pairs(nums.clone()));
            for (name, solve) in SOLUTIONS {
                // u testovima bez optimizacije je kvadratno predugo
                if name != "brute_force" {
                    assert_eq!(solve(nums.clone()), answer, "{name}");
                }
            }
        };
        run(vec![-1; n as usize], Some(all));
        run(vec![i32::MIN; n as usize], Some(all));
        run(vec![i32::MAX; n as usize], Some(0));
        // uređeno rastuće: samo pozitivni nemaju nijedan par
        run((1..=n).collect(), Some(0));
        // negativni -(n+k)..: 2 * najveći je ispod najmanjeg
        run((0..n).map(|i| i - 2 * n).collect(), Some(all));
        let mixed: Vec<i32> = (0..n)
            .map(|i| i.wrapping_mul(0x9E37_79B1_u32 as i32))
            .collect();
        run(mixed, None);
    }
}
