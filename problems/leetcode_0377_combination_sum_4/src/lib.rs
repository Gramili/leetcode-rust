//! LeetCode 377: Combination Sum IV.
//! https://leetcode.com/problems/combination-sum-iv/
//!
//! Dati su različiti pozitivni brojevi i cilj. Koliko ima rasporeda (nizova,
//! gde je redosled važan) sa tačno tim zbirom, ako se svaki broj sme uzeti
//! koliko god puta? Brojeva je od 1 do 200, i oni i cilj su od 1 do 1.000, a
//! odgovor staje u 32 bita.

pub mod backtracking;
pub mod memo;
pub mod table;

pub type Solution = fn(Vec<i32>, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("backtracking", backtracking::combination_sum4),
    ("memo", memo::combination_sum4),
    ("table", table::combination_sum4),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Uzor koji ne može da se prelije: posle najveće vrednosti stoji `None`.
    fn exact(nums: &[i32], target: i32) -> Vec<Option<u128>> {
        let mut ways = vec![Some(1)];
        for sum in 1..=target {
            let parts = nums.iter().filter(|x| **x <= sum);
            let mut total = parts.map(|x| ways[(sum - x) as usize]);
            ways.push(total.try_fold(0_u128, |a, b| a.checked_add(b?)));
        }
        ways
    }

    /// Odgovor, ako staje u i32; drugačiji ulaz zadatak ne daje.
    fn expected(nums: &[i32], target: i32) -> Option<i32> {
        i32::try_from(exact(nums, target)[target as usize]?).ok()
    }

    /// Bez vraćanja unazad, koje pravi svaki raspored posebno.
    fn check_fast(nums: &[i32], target: i32, expected: i32) {
        for (name, solve) in &SOLUTIONS[1..] {
            let got = solve(nums.to_vec(), target);
            assert_eq!(got, expected, "{name}: {nums:?}, {target}");
        }
    }

    fn check(nums: &[i32], target: i32, expected: i32) {
        let got = backtracking::combination_sum4(nums.to_vec(), target);
        assert_eq!(got, expected, "backtracking: {nums:?}, {target}");
        check_fast(nums, target, expected);
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 3], 4, 7);
        check(&[9], 3, 0);
    }

    #[test]
    fn borders() {
        check(&[1], 1, 1);
        check(&[1], 1_000, 1);
        check(&[1_000], 1_000, 1);
        check(&[1_000], 999, 0);
        check(&[1_000, 1], 1_000, 2);
        check(&[3, 1, 2], 4, 7); // ulaz ne mora da bude uređen
        check(&[5, 7], 13, 0);
        check(&[5, 7], 12, 2); // 5 + 7 i 7 + 5
    }

    /// Kombinacije i rasporedi su dva različita pitanja.
    #[test]
    fn loop_order_matters() {
        fn choices(nums: &[usize], target: usize) -> i32 {
            let mut ways = vec![0; target + 1];
            ways[0] = 1;
            for &x in nums {
                for sum in x..=target {
                    ways[sum] += ways[sum - x];
                }
            }
            ways[target]
        }
        assert_eq!(choices(&[1, 2, 3], 4), 4);
        assert_eq!(table::combination_sum4(vec![1, 2, 3], 4), 7);
    }

    /// Odgovor je nula, a međuvrednost ne staje ni u 128 bita.
    #[test]
    fn unused_sums_overflow() {
        let even: Vec<i32> = (1..=200).map(|x| 2 * x).collect();
        let ways = exact(&even, 999);
        assert_eq!(ways[62], Some(1 << 30)); // 31 dvojka: 2^30
        assert_eq!(ways[66], Some(1 << 32));
        assert_eq!(ways[998], None);
        check_fast(&even, 999, 0);
        // isto, a odgovor nije nula: neparan zbir daje samo neparan broj
        let mut nums = vec![2, 4, 6, 8, 999];
        check_fast(&nums, 999, 1);
        nums.push(997); // 997 + 2 i 2 + 997
        check_fast(&nums, 999, 3);
    }

    /// Najveći odgovor koji daju 1 i 2, a da staje: Fibonačijev broj.
    #[test]
    fn largest_answers() {
        check_fast(&[1, 2], 45, 1_836_311_903);
        let ones_to_thirty: Vec<i32> = (1..=200).collect();
        check_fast(&ones_to_thirty, 31, 1 << 30);
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = move |limit: i32| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as i32
        };
        // kratki: sva tri rešenja
        for _ in 0..5_000 {
            let mut nums: Vec<i32> = (0..=below(5)).map(|_| 1 + below(12)).collect();
            nums.sort_unstable();
            nums.dedup();
            let target = 1 + below(16);
            check(&nums, target, expected(&nums, target).unwrap());
        }
        // do najvećih dozvoljenih; oni sa prevelikim odgovorom se preskaču
        let mut kept = 0;
        while kept < 300 {
            let (count, least) = (1 + below(200), 1 + below(400));
            let step = 1 + below(3);
            let mut nums: Vec<i32> = (0..count)
                .map(|_| (least + step * below(600)).min(1_000))
                .collect();
            nums.sort_unstable();
            nums.dedup();
            for i in (1..nums.len()).rev() {
                nums.swap(i, below(i as i32 + 1) as usize);
            }
            let target = 1 + below(1_000);
            if let Some(answer) = expected(&nums, target) {
                check_fast(&nums, target, answer);
                kept += 1;
            }
        }
    }
}
