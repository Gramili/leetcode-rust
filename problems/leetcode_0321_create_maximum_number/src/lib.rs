//! LeetCode 321: Create Maximum Number.
//! https://leetcode.com/problems/create-maximum-number/
//!
//! Data su dva niza cifara. Od njihovih cifara sastavi najveći broj od k
//! cifara, tako da cifre iz istog niza zadrže redosled. Svaki niz ima od 1
//! do 500 cifara, a k je od 1 do ukupnog broja cifara.

pub mod every_choice;
pub mod frontier;
pub mod split_and_merge;

pub type Solution = fn(Vec<i32>, Vec<i32>, i32) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("every_choice", every_choice::max_number),
    ("split_and_merge", split_and_merge::max_number),
    ("frontier", frontier::max_number),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums1: &[i32], nums2: &[i32], k: usize, expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(
                solve(nums1.to_vec(), nums2.to_vec(), k as i32),
                expected,
                "{name}: {nums1:?} {nums2:?} k = {k}"
            );
        }
    }

    /// Bez eksponencijalnog rešenja, za duge ulaze.
    fn check_long(nums1: &[i32], nums2: &[i32], k: usize, expected: &[i32]) {
        for (name, solve) in &SOLUTIONS[1..] {
            assert_eq!(
                solve(nums1.to_vec(), nums2.to_vec(), k as i32),
                expected,
                "{name}: k = {k}"
            );
        }
    }

    /// Uzor koji ne deli ništa sa rešenjima: tabela najboljih brojeva od t
    /// cifara za svaki par krajeva, a cifra se ili preskače ili uzima.
    fn expected(a: &[i32], b: &[i32], k: usize) -> Vec<i32> {
        let (m, n) = (a.len(), b.len());
        let mut shorter = vec![vec![Some(Vec::new()); n + 1]; m + 1];
        for _ in 0..k {
            let mut table: Vec<Vec<Option<Vec<i32>>>> = vec![vec![None; n + 1]; m + 1];
            for i in (0..=m).rev() {
                for j in (0..=n).rev() {
                    let mut best = None;
                    if i < m {
                        let taken = shorter[i + 1][j].as_ref();
                        let taken = taken.map(|rest| [&[a[i]], &rest[..]].concat());
                        best = best.max(table[i + 1][j].clone()).max(taken);
                    }
                    if j < n {
                        let taken = shorter[i][j + 1].as_ref();
                        let taken = taken.map(|rest| [&[b[j]], &rest[..]].concat());
                        best = best.max(table[i][j + 1].clone()).max(taken);
                    }
                    table[i][j] = best;
                }
            }
            shorter = table;
        }
        shorter[0][0].clone().unwrap()
    }

    fn random_source(mut state: u64) -> impl FnMut(usize) -> usize {
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[3, 4, 6, 5], &[9, 1, 2, 5, 8, 3], 5, &[9, 8, 6, 5, 3]);
        check(&[6, 7], &[6, 0, 4], 5, &[6, 7, 6, 0, 4]);
        check(&[3, 9], &[8, 9], 3, &[9, 8, 9]);
    }

    #[test]
    fn borders() {
        check(&[0], &[0], 1, &[0]);
        check(&[0], &[0], 2, &[0, 0]);
        check(&[4], &[7], 1, &[7]);
        check(&[4], &[7], 2, &[7, 4]);
        // ceo broj iz jednog niza
        check(&[9, 9, 9], &[1, 1], 3, &[9, 9, 9]);
        check(&[1, 1], &[9, 9, 9], 3, &[9, 9, 9]);
        // k traži i cifre iz kraćeg niza
        check(&[1], &[2, 3, 4], 4, &[2, 3, 4, 1]);
        // vodeća nula sme da ostane
        check(&[0, 1], &[0], 3, &[0, 1, 0]);
    }

    #[test]
    fn ties() {
        // ista prva cifra: odlučuje ono što dolazi iza nje
        check(&[6, 7], &[6, 0], 4, &[6, 7, 6, 0]);
        check(&[6, 7], &[6, 0], 3, &[7, 6, 0]);
        check(&[6, 0], &[6, 7], 4, &[6, 7, 6, 0]);
        // ostatak koji je početak drugog
        check(&[2, 2], &[2, 2, 3], 5, &[2, 2, 3, 2, 2]);
        check(&[2, 2], &[2, 2, 1], 5, &[2, 2, 2, 2, 1]);
        check(&[5, 5, 5], &[5, 5, 5], 4, &[5, 5, 5, 5]);
    }

    #[test]
    fn random() {
        let mut below = random_source(0x9E37_79B9_7F4A_7C15);
        for _ in 0..6_000 {
            let kinds = 1 + below(10);
            let (m, n) = (1 + below(5), 1 + below(5));
            let a: Vec<i32> = (0..m).map(|_| below(kinds) as i32).collect();
            let b: Vec<i32> = (0..n).map(|_| below(kinds) as i32).collect();
            let k = 1 + below(m + n);
            check(&a, &b, k, &expected(&a, &b, k));
        }
    }

    /// Duži nizovi, gde svi izbori više ne stižu.
    #[test]
    fn random_long() {
        let mut below = random_source(0x2545_F491_4F6C_DD1D);
        for _ in 0..400 {
            let kinds = 1 + below(4);
            let (m, n) = (1 + below(24), 1 + below(24));
            let a: Vec<i32> = (0..m).map(|_| below(kinds) as i32).collect();
            let b: Vec<i32> = (0..n).map(|_| below(kinds) as i32).collect();
            let k = 1 + below(m + n);
            check_long(&a, &b, k, &expected(&a, &b, k));
        }
    }

    #[test]
    fn longest() {
        let mut below = random_source(0xD1B5_4A32_D192_ED03);
        let same = vec![7; 500];
        for k in [1, 499, 500, 501, 999, 1_000] {
            check_long(&same, &same, k, &vec![7; k]);
        }
        for kinds in [2, 10] {
            for k in [1, 250, 500, 750, 1_000] {
                let a: Vec<i32> = (0..500).map(|_| below(kinds) as i32).collect();
                let b: Vec<i32> = (0..500).map(|_| below(kinds) as i32).collect();
                let answer = frontier::max_number(a.clone(), b.clone(), k);
                assert_eq!(answer.len(), k as usize);
                check_long(&a, &b, k as usize, &answer);
            }
        }
        // nejednake dužine, i kraći niz na oba mesta
        let a: Vec<i32> = (0..500).map(|_| below(3) as i32).collect();
        for k in [1, 250, 501] {
            let answer = frontier::max_number(a.clone(), vec![1], k);
            check_long(&a, &[1], k as usize, &answer);
            check_long(&[1], &a, k as usize, &answer);
        }
    }
}
