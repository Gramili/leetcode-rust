//! LeetCode 448: Find All Numbers Disappeared in an Array.
//! https://leetcode.com/problems/find-all-numbers-disappeared-in-an-array/
//!
//! Niz ima n brojeva od 1 do n, uz bilo koliko ponavljanja. Vrati sve
//! brojeve od 1 do n kojih u njemu nema. Važi 1 <= n <= 10^5. Dodatno
//! pitanje traži O(n) bez dodatne memorije, pri čemu se odgovor ne računa.

pub mod hash_set;
pub mod own_place;
pub mod seen_table;
pub mod sign_marks;

pub type Solution = fn(Vec<i32>) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("hash_set", hash_set::find_disappeared_numbers),
    ("seen_table", seen_table::find_disappeared_numbers),
    ("own_place", own_place::find_disappeared_numbers),
    ("sign_marks", sign_marks::find_disappeared_numbers),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec()), expected, "{name}: {nums:?}");
        }
    }

    /// Prost oblik: za svaku vrednost ceo niz.
    fn brute_force(nums: &[i32]) -> Vec<i32> {
        let wanted = 1..=nums.len() as i32;
        wanted.filter(|v| !nums.contains(v)).collect()
    }

    fn below(state: &mut u64, limit: usize) -> usize {
        *state ^= *state << 13;
        *state ^= *state >> 7;
        *state ^= *state << 17;
        ((*state >> 20) % limit as u64) as usize
    }

    #[test]
    fn leetcode_examples() {
        check(&[4, 3, 2, 7, 8, 2, 3, 1], &[5, 6]);
        check(&[1, 1], &[2]);
    }

    #[test]
    fn borders() {
        check(&[1], &[]);
        check(&[2, 2], &[1]);
        check(&[2, 1], &[]);
        check(&[3, 3, 3], &[1, 2]);
        // paran i neparan broj ponavljanja istog broja
        check(&[2, 2, 2, 2, 5], &[1, 3, 4]);
        check(&[1, 1, 1, 1, 1], &[2, 3, 4, 5]);
    }

    /// Svaki niz do n = 7.
    #[test]
    fn every_input() {
        for n in 1..=7_usize {
            for code in 0..n.pow(n as u32) {
                let digit = |i: u32| (code / n.pow(i) % n) as i32 + 1;
                let nums: Vec<i32> = (0..n as u32).map(digit).collect();
                check(&nums, &brute_force(&nums));
            }
        }
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for round in 0..5_000 {
            let n = 1 + round % 90;
            // uzak opseg vrednosti daje mnogo ponavljanja
            let top = 1 + below(&mut state, n);
            let nums: Vec<i32> = (0..n).map(|_| 1 + below(&mut state, top) as i32).collect();
            check(&nums, &brute_force(&nums));
        }
    }

    #[test]
    fn longest() {
        let n = 100_000;
        let mut state = 7;
        let nums: Vec<i32> = (0..n).map(|_| 1 + below(&mut state, n) as i32).collect();
        let answer = hash_set::find_disappeared_numbers(nums.clone());
        assert!(answer.len() > 30_000);
        check(&nums, &answer);

        let last = n as i32;
        check(&(1..=last).rev().collect::<Vec<_>>(), &[]);
        check(&vec![last; n], &(1..last).collect::<Vec<_>>());
        check(&vec![1; n], &(2..=last).collect::<Vec<_>>());
    }

    /// Tvrdnje sa stranice: `abs` briše oznake, a okretanje znaka bez
    /// `abs` greši kad se broj javi paran broj puta.
    #[test]
    fn erasing_and_toggling() {
        let nums = [4_i32, 3, 2, 7, 8, 2, 3, 1];
        let (mut kept, mut toggled) = (nums, nums);
        for i in 0..nums.len() {
            let place = kept[i].unsigned_abs() as usize - 1;
            kept[place] = -kept[place].abs();
            toggled[place] = -toggled[place];
        }
        assert_eq!(kept, [-4, -3, -2, -7, 8, 2, -3, -1]);
        assert_eq!(kept.map(i32::abs), nums);

        let plus = (1..=8).filter(|v| toggled[v - 1] > 0);
        assert_eq!(plus.collect::<Vec<_>>(), [2, 3, 5, 6]);
    }
}
