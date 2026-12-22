//! Binarna pretraga: nađi indeks vrednosti u sortiranom nizu, ili -1.
//! Niz ima različite vrednosti, poređane od najmanje ka najvećoj.

pub mod binary_search;
pub mod linear;

pub type Solver = fn(&[i32], i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 2] = [
    ("linear", linear::search),
    ("binary_search", binary_search::search),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], target: i32) {
        let expected = nums
            .iter()
            .position(|&x| x == target)
            .map_or(-1, |i| i as i32);
        for (name, solve) in SOLUTIONS {
            assert_eq!(
                solve(nums, target),
                expected,
                "{name}: nums={nums:?} target={target}"
            );
        }
    }

    #[test]
    fn examples() {
        check(&[-1, 0, 3, 5, 9, 12], 9);
        check(&[-1, 0, 3, 5, 9, 12], 2);
        check(&[5], 5);
        check(&[5], -5);
        check(&[], 1);
    }

    /// Svaki položaj vrednosti, plus vrednosti pre prvog i posle poslednjeg.
    #[test]
    fn every_position() {
        for n in 1..=40 {
            let nums: Vec<i32> = (0..n).map(|k| 2 * k).collect();
            for k in -1..=2 * n {
                check(&nums, k);
            }
        }
    }

    /// Najmanja i najveća vrednost tipa, i kao elementi i kao traženi broj.
    #[test]
    fn extreme_values() {
        let nums = [i32::MIN, i32::MIN + 1, -1, 0, 1, i32::MAX - 1, i32::MAX];
        for &x in &nums {
            check(&nums, x);
        }
        for missing in [i32::MIN + 2, -2, 2, i32::MAX - 2] {
            check(&nums, missing);
        }
        for target in [i32::MIN, 0, i32::MAX] {
            check(&[0], target);
            check(&[], target);
        }
    }

    /// Milion brojeva: krajevi, sredina i nasumična mesta, pored biblioteke.
    #[test]
    fn large_array_agrees_with_library() {
        let nums: Vec<i32> = (0..1_000_000).map(|k| 3 * k - 1_500_000).collect();
        let last = nums.len() - 1;
        let spots = [0, 1, last / 2, last / 2 + 1, last - 1, last];
        for i in spots.into_iter().chain((0..last).step_by(997)) {
            assert_eq!(binary_search::search(&nums, nums[i]), i as i32);
            for missing in [nums[i] - 1, nums[i] + 1] {
                assert!(nums.binary_search(&missing).is_err());
                assert_eq!(binary_search::search(&nums, missing), -1);
            }
        }
    }

    /// Sa strane, „Zamke“: kod jednakih vrednosti nađe se neka od njih, a prvu
    /// daje `partition_point`.
    #[test]
    fn repeated_values_give_some_index() {
        let nums = [1, 4, 4, 4, 4, 9];
        assert_eq!(binary_search::search(&nums, 4), 3);
        assert_eq!(nums.partition_point(|&x| x < 4), 1);
        assert_eq!(nums.binary_search(&5), Err(5));
    }

    /// Sa strane, „Na šta paziti“: nesortiran niz ne javlja grešku, nego -1.
    #[test]
    fn unsorted_input_fails_silently() {
        let reversed = [91, 72, 56, 38, 23, 16, 12, 8, 5, 2];
        assert_eq!(linear::search(&reversed, 56), 2);
        assert_eq!(binary_search::search(&reversed, 56), -1);
    }

    /// Zbir granica prekorači 32-bitni tip, a oblik iz koda ne. Niz te dužine
    /// ne može da se napravi u testu, pa se proverava sam račun.
    #[test]
    fn midpoint_does_not_overflow() {
        let (lo, hi) = (1_500_000_000_i32, 2_000_000_000_i32);
        assert_eq!(lo.checked_add(hi), None);
        assert_eq!(lo + (hi - lo) / 2, 1_750_000_000);
        for lo in 0..50usize {
            for hi in lo..50 {
                assert_eq!(lo + (hi - lo) / 2, (lo + hi) / 2);
            }
        }
    }
}
