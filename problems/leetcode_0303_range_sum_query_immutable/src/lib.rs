//! LeetCode 303: Range Sum Query - Immutable.
//! https://leetcode.com/problems/range-sum-query-immutable/
//!
//! Napravi `NumArray(nums)` sa `sum_range(left, right)`, koji vraća zbir
//! brojeva od mesta left do mesta right, sa oba kraja. Niz ima od 1 do 10^4
//! brojeva između -10^5 i 10^5, ne menja se, a poziva je najviše 10^4.
//!
//! Ovo je zadatak sa klasom: svako rešenje je struktura `NumArray`, a
//! `SOLUTIONS` za svaku daje funkciju koja redom odgovori na sva pitanja.

pub mod all_pairs;
pub mod per_query;
pub mod prefix;

/// Napravi strukturu nad nizom i vrati odgovore na pitanja (left, right).
pub type Runner = fn(Vec<i32>, &[(i32, i32)]) -> Vec<i32>;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |nums: Vec<i32>, queries: &[(i32, i32)]| {
            let array = $module::NumArray::new(nums);
            let answer = |&(left, right): &(i32, i32)| array.sum_range(left, right);
            queries.iter().map(answer).collect()
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 3] = [
    ("per_query", runner!(per_query)),
    ("all_pairs", runner!(all_pairs)),
    ("prefix", runner!(prefix)),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Prost oblik: petlja po mestima, u i64.
    fn simple(nums: &[i32], (left, right): (i32, i32)) -> i32 {
        let mut sum = 0_i64;
        for i in left..=right {
            sum += i64::from(nums[i as usize]);
        }
        i32::try_from(sum).expect("zbir staje u i32")
    }

    fn check(nums: &[i32], queries: &[(i32, i32)]) {
        let expected: Vec<i32> = queries.iter().map(|&q| simple(nums, q)).collect();
        for (name, run) in SOLUTIONS {
            let got = run(nums.to_vec(), queries);
            assert_eq!(got, expected, "{name}: {nums:?} {queries:?}");
        }
    }

    fn every_query(n: usize) -> Vec<(i32, i32)> {
        let n = n as i32;
        (0..n).flat_map(|l| (l..n).map(move |r| (l, r))).collect()
    }

    #[test]
    fn leetcode_example() {
        let nums = [-2, 0, 3, -5, 2, -1];
        let queries = [(0, 2), (2, 5), (0, 5)];
        for (name, run) in SOLUTIONS {
            assert_eq!(run(nums.to_vec(), &queries), [1, -1, -3], "{name}");
        }
    }

    #[test]
    fn borders() {
        check(&[7], &[(0, 0), (0, 0)]);
        check(&[7], &[]);
        check(&[5, -5], &every_query(2));
        check(&[0; 6], &every_query(6));
        check(&[1, 2, 3, 4, 5], &every_query(5));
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
        for _ in 0..5_000 {
            let n = 1 + below(12) as usize;
            let top = [3, 100, 100_000][below(3) as usize];
            let nums: Vec<i32> = (0..n)
                .map(|_| below(2 * top + 1) as i32 - top as i32)
                .collect();
            check(&nums, &every_query(n));
        }
    }

    /// Najveći niz i najveće vrednosti: zbir je milijarda i staje u i32.
    /// Tabela svih odgovora bi ovde imala 50 miliona brojeva, pa se
    /// proverava na kraćem nizu.
    #[test]
    fn largest() {
        for value in [100_000, -100_000] {
            let nums = vec![value; 10_000];
            let queries = [(0, 9_999), (0, 0), (9_999, 9_999), (1, 9_998)];
            let expected = [10_000, 1, 1, 9_998].map(|count| count * value);
            for (name, run) in SOLUTIONS {
                if name != "all_pairs" {
                    assert_eq!(run(nums.clone(), &queries), expected, "{name}");
                }
            }
        }
        let nums: Vec<i32> = (0..300).map(|i| (i * 7_919) % 200_001 - 100_000).collect();
        check(&nums, &every_query(300));
    }

    /// Brojevi sa stranice: 4 bajta po odgovoru.
    #[test]
    fn table_size() {
        let n = 10_000_usize;
        assert_eq!(n * (n + 1) / 2, 50_005_000);
        assert_eq!(n * (n + 1) / 2 * size_of::<i32>(), 200_020_000);
    }
}
