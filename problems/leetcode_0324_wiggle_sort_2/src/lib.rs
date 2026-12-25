//! LeetCode 324: Wiggle Sort II.
//! https://leetcode.com/problems/wiggle-sort-ii/
//!
//! Preuredi niz u mestu tako da bude
//! nums[0] < nums[1] > nums[2] < nums[3] ... Niz ima od 1 do 5 · 10^4
//! brojeva, od 0 do 5000, i odgovor sigurno postoji. Ispravnih odgovora ima
//! više; dovoljan je jedan. Dodatno pitanje: može li u O(n) vremena i/ili
//! sa O(1) dodatne memorije?

// Potpis sa `&mut Vec` propisuje LeetCode, i kad bi isečak bio dovoljan.
#![allow(clippy::ptr_arg)]

pub mod counting;
pub mod median_partition;
pub mod sorting;

pub type Solution = fn(&mut Vec<i32>);

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("sorting", sorting::wiggle_sort),
    ("counting", counting::wiggle_sort),
    ("median_partition", median_partition::wiggle_sort),
];

/// Da li se niz strogo njiše: dolina na parnom, vrh na neparnom mestu.
pub fn wiggles(nums: &[i32]) -> bool {
    nums.windows(2)
        .enumerate()
        .all(|(i, w)| if i % 2 == 0 { w[0] < w[1] } else { w[0] > w[1] })
}

/// Ima li niz ijedan ispravan raspored. Isti brojevi ne smeju da budu
/// susedi, pa nijedan ne sme da zauzme više od polovine mesta. Tačno
/// polovina (naviše) je dozvoljena samo ako svi stanu u doline, dakle kad
/// je taj broj najmanji.
pub fn solvable(nums: &[i32]) -> bool {
    let n = nums.len();
    let mut sorted = nums.to_vec();
    sorted.sort_unstable();
    sorted
        .chunk_by(|a, b| a == b)
        .all(|same| same.len() <= n / 2 || same.len() == n.div_ceil(2) && same[0] == sorted[0])
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Odgovora ima više, pa se proverava uslov i da su brojevi ostali isti.
    fn check(nums: &[i32]) {
        assert!(solvable(nums), "test nema odgovor: {nums:?}");
        let mut before = nums.to_vec();
        before.sort_unstable();
        for (name, solve) in SOLUTIONS {
            let mut got = nums.to_vec();
            solve(&mut got);
            assert!(wiggles(&got), "{name}: {nums:?} -> {got:?}");
            got.sort_unstable();
            assert_eq!(got, before, "{name}: brojevi nisu isti");
        }
    }

    /// Bilo koji raspored, isprobavanjem mesto po mesto.
    fn exists(left: &mut [i32], made: &mut Vec<i32>) -> bool {
        if left.iter().all(|c| *c == 0) {
            return true;
        }
        (0..left.len()).any(|v| {
            if left[v] == 0 {
                return false;
            }
            left[v] -= 1;
            made.push(v as i32);
            let found = wiggles(made) && exists(left, made);
            made.pop();
            left[v] += 1;
            found
        })
    }

    fn random() -> impl FnMut(u64) -> u64 {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 5, 1, 1, 6, 4]);
        check(&[1, 3, 2, 2, 3, 1]);
        // baš ovaj odgovor stoji u prvom primeru
        let mut nums = vec![1, 5, 1, 1, 6, 4];
        sorting::wiggle_sort(&mut nums);
        assert_eq!(nums, [1, 6, 1, 5, 1, 4]);
    }

    #[test]
    fn short() {
        check(&[]);
        check(&[7]);
        check(&[1, 2]);
        check(&[2, 1]);
        check(&[0, 5000]);
        check(&[1, 1, 2]);
        check(&[2, 1, 1]);
    }

    /// Broj oko sredine se ponavlja najviše puta što sme.
    #[test]
    fn many_equal_to_median() {
        check(&[4, 5, 5, 6]);
        check(&[1, 2, 2, 2, 3, 4]);
        check(&[1, 1, 2, 2, 2, 3]);
        check(&[1, 2, 2, 3, 3, 3, 4, 5]);
        check(&[1, 1, 1, 1, 2, 2, 2]);
        for half in 1..40 {
            // polovina istih, ostali veći, manji, ili sa obe strane
            let same = vec![50; half];
            for smaller in 0..=half {
                let mut nums = same.clone();
                nums.extend((0..half).map(|i| if i < smaller { 9 } else { 90 }));
                if solvable(&nums) {
                    check(&nums);
                }
            }
        }
    }

    /// Svaki niz do sedam brojeva od 0 do 3: `solvable` se slaže sa
    /// isprobavanjem, a rešenja rade kad god odgovor postoji.
    #[test]
    fn every_short_array() {
        for n in 1..=7_u32 {
            for code in 0..4_u32.pow(n) {
                let digit = |i| (code / 4_u32.pow(i) % 4) as i32;
                let nums: Vec<i32> = (0..n).map(digit).collect();
                let mut left = [0; 4];
                nums.iter().for_each(|&x| left[x as usize] += 1);
                let possible = exists(&mut left, &mut Vec::new());
                assert_eq!(solvable(&nums), possible, "{nums:?}");
                if possible {
                    check(&nums);
                }
            }
        }
    }

    #[test]
    fn random_and_longest() {
        let mut below = random();
        let mut checked = 0;
        for _ in 0..20_000 {
            let (n, top) = (1 + below(40), 2 + below(30));
            let nums: Vec<i32> = (0..n).map(|_| below(top) as i32).collect();
            if solvable(&nums) {
                check(&nums);
                checked += 1;
            }
        }
        assert!(checked > 10_000);
        for n in [49_999, 50_000] {
            for top in [3, 100, 5_001] {
                check(&(0..n).map(|_| below(top) as i32).collect::<Vec<i32>>());
            }
            check(&(0..n).map(|i| i / 10).collect::<Vec<i32>>());
            check(&(0..n).rev().map(|i| i / 10).collect::<Vec<i32>>());
            // tačno polovina mesta je ista, najmanja vrednost
            check(
                &(0..n)
                    .map(|i| i % 2 * (1 + i % 4_999))
                    .collect::<Vec<i32>>(),
            );
        }
    }

    /// Zamka: postupak iz zadatka 280 ovde nije dovoljan.
    #[test]
    fn single_pass_is_not_enough() {
        let mut nums = vec![2, 2, 1, 1];
        for i in 1..nums.len() {
            let wrong = if i % 2 == 1 {
                nums[i - 1] > nums[i]
            } else {
                nums[i - 1] < nums[i]
            };
            if wrong {
                nums.swap(i - 1, i);
            }
        }
        assert!(!wiggles(&nums));
        check(&[2, 2, 1, 1]);
    }
}
