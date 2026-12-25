//! LeetCode 330: Patching Array.
//! https://leetcode.com/problems/patching-array/
//!
//! Dat je uređen niz pozitivnih brojeva i granica n. Dodaj što manje
//! brojeva tako da svaki broj od 1 do n bude zbir nekih elemenata niza.
//! Niz ima od 1 do 1.000 brojeva, svaki do 10^4, a n je do 2^31 - 1.

pub mod every_patch;
pub mod reach;
pub mod sum_table;

pub type Solution = fn(Vec<i32>, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("every_patch", every_patch::min_patches),
    ("sum_table", sum_table::min_patches),
    ("reach", reach::min_patches),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], n: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec(), n), expected, "{name}: {nums:?}, {n}");
        }
    }

    /// Bez svih dodataka, za veće granice.
    fn check_long(nums: &[i32], n: i32, expected: i32) {
        for (name, solve) in &SOLUTIONS[1..] {
            assert_eq!(solve(nums.to_vec(), n), expected, "{name}: n = {n}");
        }
    }

    fn random_source(mut state: u64) -> impl FnMut(u64) -> i32 {
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit) as i32
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 3], 6, 1);
        check(&[1, 5, 10], 20, 2);
        check(&[1, 2, 2], 5, 0);
    }

    #[test]
    fn borders() {
        check(&[1], 1, 0);
        check(&[2], 1, 1);
        check(&[1], 2, 1);
        // prvi broj nije 1, pa jedinica uvek mora da se doda
        check(&[2, 3], 6, 1);
        // svi brojevi su veći od granice i ne pomažu
        check(&[50, 60], 7, 3);
        // ponovljene jedinice rastu za po jedan
        check(&[1, 1, 1, 1], 5, 1);
        // nadovezuje se tačno na ivicu, i promaši za jedan
        check(&[1, 2, 4], 7, 0);
        check(&[1, 2, 5], 8, 1);
    }

    /// Uzor su svi dodaci: oni ne koriste nijedno zapažanje o dometu.
    #[test]
    fn random() {
        let mut below = random_source(0x9E37_79B9_7F4A_7C15);
        for _ in 0..3_000 {
            let n = 1 + below(16);
            let len = 1 + below(5);
            let mut nums: Vec<i32> = (0..len).map(|_| 1 + below(n as u64 + 2)).collect();
            nums.sort_unstable();
            check(&nums, n, every_patch::min_patches(nums.clone(), n));
        }
    }

    #[test]
    fn random_long() {
        let mut below = random_source(0x2545_F491_4F6C_DD1D);
        for _ in 0..1_500 {
            let n = 1 + below(3_000);
            let (len, top) = (1 + below(40), 1 + below(1_000));
            let mut nums: Vec<i32> = (0..len).map(|_| 1 + below(top as u64)).collect();
            nums.sort_unstable();
            check_long(&nums, n, sum_table::min_patches(nums.clone(), n));
        }
    }

    /// Najveća granica: tabela bi tražila 2 GB, pa ostaje samo domet.
    #[test]
    fn largest() {
        let solve = reach::min_patches;
        assert_eq!(solve(vec![10_000], i32::MAX), 31);
        // 1, 2, 4... sami stepeni dvojke do 2^30 pokriju tačno 2^31 - 1
        assert_eq!(solve(vec![1], i32::MAX), 30);
        assert_eq!(solve(vec![1, 2, 31, 33], i32::MAX), 28);
        // hiljadu desetohiljadarki je 10^7; do prve treba 14 dodataka
        assert_eq!(solve(vec![10_000; 1_000], 10_000_000), 14);
        assert_eq!(solve(vec![10_000; 1_000], i32::MAX), 22);
        assert_eq!(solve(vec![1; 1_000], 1_000), 0);
        check_long(&[1; 1_000], 1_001, 1);
        check_long(&[10_000; 1_000], 100_000, 14);
    }
}
