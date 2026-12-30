//! LeetCode 384: Shuffle an Array.
//! https://leetcode.com/problems/shuffle-an-array/
//!
//! Klasa dobije niz različitih brojeva. `shuffle` vraća njegov slučajan
//! raspored, tako da su svi rasporedi jednako verovatni, a `reset` početni.
//! Brojeva je od 1 do 50, od -1.000.000 do 1.000.000, a poziva najviše
//! 10.000.

pub mod draw_from_list;
pub mod fisher_yates;
pub mod random_keys;

/// Seme, niz i broj mešanja; posle svakog mešanja `reset` mora da vrati
/// početni niz.
pub type Runner = fn(u64, &[i32], usize) -> Vec<Vec<i32>>;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |seed, nums, rounds| {
            let array = $module::Solution::with_seed(nums.to_vec(), seed);
            (0..rounds)
                .map(|_| {
                    let mixed = array.shuffle();
                    assert_eq!(array.reset(), nums);
                    mixed
                })
                .collect()
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 3] = [
    ("draw_from_list", runner!(draw_from_list)),
    ("random_keys", runner!(random_keys)),
    ("fisher_yates", runner!(fisher_yates)),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::{HashMap, HashSet};

    /// Svaki rezultat mora da ima iste brojeve kao ulaz.
    fn check(seed: u64, nums: &[i32], rounds: usize) {
        let mut want = nums.to_vec();
        want.sort_unstable();
        for (name, run) in SOLUTIONS {
            for mut mixed in run(seed, nums, rounds) {
                mixed.sort_unstable();
                assert_eq!(mixed, want, "{name}");
            }
        }
    }

    #[test]
    fn leetcode_example() {
        (0..50).for_each(|seed| check(seed, &[1, 2, 3], 10));
    }

    #[test]
    fn small_and_repeated() {
        check(1, &[], 3);
        check(1, &[7], 3);
        check(1, &[-1_000_000, 1_000_000], 20);
        // Zadatak obećava različite brojeve, ali ni ponavljanje ne smeta.
        check(1, &[3, 3, 3, 1], 20);
    }

    /// Primer sa stranice; isti generator je u `problem.js`.
    #[test]
    fn page_example() {
        let nums = [10, 20, 30, 40, 50, 60];
        let want: [[i32; 6]; 3] = [
            [30, 60, 50, 20, 10, 40],
            [50, 10, 40, 60, 30, 20],
            [30, 60, 20, 50, 40, 10],
        ];
        for ((name, run), want) in SOLUTIONS.into_iter().zip(want) {
            assert_eq!(run(4, &nums, 1)[0], want, "{name}");
        }
    }

    #[test]
    fn random_and_largest() {
        for n in 0..=50 {
            let nums: Vec<i32> = (0..n).map(|i| (i * 7_919) % 1_009 - 500).collect();
            check(n as u64, &nums, 40);
        }
        let nums: Vec<i32> = (0..50).collect();
        check(9, &nums, 10_000);
        // Preko ograničenja zadatka.
        let long: Vec<i32> = (0..20_000).collect();
        check(9, &long, 2);
    }

    /// Hi-kvadrat nad svim rasporedima četiri broja: 24 ishoda, a
    /// ravnomeran izbor pređe 49,7 jednom u hiljadu. Seme je stalno.
    fn chi_square(rows: impl IntoIterator<Item = Vec<i32>>) -> f64 {
        let mut count: HashMap<Vec<i32>, f64> = HashMap::new();
        let mut total = 0.0;
        for row in rows {
            *count.entry(row).or_default() += 1.0;
            total += 1.0;
        }
        assert_eq!(count.len(), 24);
        let expected = total / 24.0;
        count
            .values()
            .map(|c| (c - expected).powi(2) / expected)
            .sum()
    }

    #[test]
    fn every_order_is_equally_likely() {
        for (name, run) in SOLUTIONS {
            let score = chi_square(run(2_024, &[1, 2, 3, 4], 120_000));
            assert!(score < 49.7, "{name}: {score}");
        }
    }

    /// Ista provera hvata zamenu sa bilo kojim mestom.
    #[test]
    fn any_place_fails_the_same_check() {
        // Ravnomerna mesta 0..4 uzimaju se sa početka ispravnog mešanja.
        let places = SOLUTIONS[2].1(7, &[0, 1, 2, 3], 480_000);
        let rows = places.chunks_exact(4).map(|throws| {
            let mut nums = vec![1, 2, 3, 4];
            for (i, throw) in throws.iter().enumerate() {
                nums.swap(i, throw[0] as usize);
            }
            nums
        });
        assert!(chi_square(rows) > 1_000.0);
    }

    /// Svih n^n bacanja pogrešnog pravila i svih n! ispravnog. Brojke za
    /// tri broja su na stranici.
    #[test]
    fn all_outcomes() {
        fn count(n: usize, first: fn(usize) -> usize) -> Vec<usize> {
            fn go(
                nums: &mut Vec<usize>,
                i: usize,
                first: fn(usize) -> usize,
                seen: &mut HashMap<Vec<usize>, usize>,
            ) {
                if i == nums.len() {
                    *seen.entry(nums.clone()).or_default() += 1;
                    return;
                }
                for k in first(i)..nums.len() {
                    nums.swap(i, k);
                    go(nums, i + 1, first, seen);
                    nums.swap(i, k);
                }
            }
            let mut seen = HashMap::new();
            go(&mut (0..n).collect(), 0, first, &mut seen);
            let mut rows: Vec<_> = seen.into_iter().collect();
            rows.sort_unstable();
            rows.into_iter().map(|(_, times)| times).collect()
        }
        // Redom: 123, 132, 213, 231, 312, 321.
        assert_eq!(count(3, |_| 0), [4, 5, 5, 5, 4, 4]);
        assert_eq!(count(3, |i| i), [1; 6]);
        assert_eq!(count(5, |i| i), [1; 120]);
        // Za dva broja greška se ne vidi: 2 · 2 je deljivo sa 2.
        assert_eq!(count(2, |_| 0), [2, 2]);
        for n in 3..=6 {
            let wrong: HashSet<usize> = count(n, |_| 0).into_iter().collect();
            assert!(wrong.len() > 1);
        }
    }

    #[test]
    fn new_is_seeded_differently() {
        let draw = || fisher_yates::Solution::new((0..50).collect()).shuffle();
        assert_ne!(draw(), draw());
    }
}
