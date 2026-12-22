//! LeetCode 4: Median of Two Sorted Arrays.
//! https://leetcode.com/problems/median-of-two-sorted-arrays/
//!
//! Data su dva sortirana niza, dužina m i n. Vrati medijanu svih m + n
//! brojeva. Zadatak traži vreme O(log(m + n)).

pub mod kth_element;
pub mod merge_sort;
pub mod partition;
pub mod two_pointers;

pub type Solver = fn(Vec<i32>, Vec<i32>) -> f64;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("merge_sort", merge_sort::find_median_sorted_arrays),
    ("two_pointers", two_pointers::find_median_sorted_arrays),
    ("kth_element", kth_element::find_median_sorted_arrays),
    ("partition", partition::find_median_sorted_arrays),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Proverava oba redosleda nizova, jer rešenja ne tretiraju nizove isto.
    fn check(a: &[i32], b: &[i32], expected: f64) {
        for (name, solve) in SOLUTIONS {
            for (x, y) in [(a, b), (b, a)] {
                let got = solve(x.to_vec(), y.to_vec());
                assert_eq!(got, expected, "{name}: {x:?} {y:?}");
            }
        }
    }

    /// Po definiciji: medijanu od manjih ima bar pola, i od većih isto.
    fn by_counting(a: &[i32], b: &[i32]) -> f64 {
        let all: Vec<i32> = a.iter().chain(b).copied().collect();
        // k-ti po veličini je onaj ispred koga može da stane k elemenata.
        let kth = |k: usize| {
            let fits = |&&x: &&i32| {
                let smaller = all.iter().filter(|&&y| y < x).count();
                let equal = all.iter().filter(|&&y| y == x).count();
                smaller <= k && k < smaller + equal
            };
            f64::from(*all.iter().find(fits).unwrap())
        };
        (kth((all.len() - 1) / 2) + kth(all.len() / 2)) / 2.0
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 3], &[2], 2.0);
        check(&[1, 2], &[3, 4], 2.5);
    }

    #[test]
    fn one_array_empty() {
        check(&[], &[1], 1.0);
        check(&[], &[2, 3], 2.5);
        check(&[], &[1, 5, 9], 5.0);
    }

    #[test]
    fn no_overlap() {
        check(&[1, 2, 3], &[10, 20, 30, 40], 10.0);
        check(&[1], &[2, 3, 4, 5, 6], 3.5);
    }

    #[test]
    fn duplicates_and_negatives() {
        check(&[2, 2, 2], &[2, 2], 2.0);
        check(&[-5, -3, -1], &[-2], -2.5);
        check(&[0, 0], &[-1, 1], 0.0);
    }

    /// Vrednosti na granici tipa ne smeju da se pomešaju sa stražarima,
    /// a njihov zbir ne sme da prekorači i32.
    #[test]
    fn extreme_values() {
        check(&[i32::MAX], &[i32::MAX], f64::from(i32::MAX));
        check(&[i32::MIN], &[i32::MIN], f64::from(i32::MIN));
        check(&[i32::MIN], &[i32::MAX], -0.5);
        check(&[i32::MIN, i32::MAX], &[7], 7.0);
    }

    /// Svi parovi sortiranih nizova do četiri elementa, vrednosti 0..4.
    #[test]
    fn all_small_pairs() {
        let mut arrays = vec![vec![]];
        let mut from = 0;
        for _ in 0..4 {
            let to = arrays.len();
            for k in from..to {
                for next in arrays[k].last().copied().unwrap_or(0)..4 {
                    let mut longer = arrays[k].clone();
                    longer.push(next);
                    arrays.push(longer);
                }
            }
            from = to;
        }
        assert_eq!(arrays.len(), 1 + 4 + 10 + 20 + 35);
        for a in &arrays {
            for b in &arrays {
                if !a.is_empty() || !b.is_empty() {
                    check(a, b, by_counting(a, b));
                }
            }
        }
    }

    #[test]
    fn upper_limit() {
        let odd: Vec<i32> = (0..1000).map(|x| 2 * x + 1).collect();
        let even: Vec<i32> = (0..1000).map(|x| 2 * x).collect();
        check(&odd, &even, 999.5);
    }
}
