//! LeetCode 406: Queue Reconstruction by Height.
//! https://leetcode.com/problems/queue-reconstruction-by-height/
//!
//! Za svakog čoveka je poznata visina h i broj k onih ispred njega koji su
//! visoki bar h. Od ispreturanog spiska sastavi red. Ljudi je od 1 do 2000,
//! visine su od 0 do 10^6, a red sigurno postoji.

pub mod fenwick;
pub mod fill_slots;
pub mod insert_tallest;

pub type Solution = fn(Vec<Vec<i32>>) -> Vec<Vec<i32>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("fill_slots", fill_slots::reconstruct_queue),
    ("insert_tallest", insert_tallest::reconstruct_queue),
    ("fenwick", fenwick::reconstruct_queue),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Prebrojavanje po definiciji: od visina u redu pravi parove [h, k].
    fn describe(heights: &[i32]) -> Vec<Vec<i32>> {
        let count = |i: usize| heights[..i].iter().filter(|h| **h >= heights[i]).count();
        (0..heights.len())
            .map(|i| vec![heights[i], count(i) as i32])
            .collect()
    }

    fn check(people: &[[i32; 2]], expected: &[[i32; 2]]) {
        let people: Vec<Vec<i32>> = people.iter().map(|p| p.to_vec()).collect();
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(people.clone()), expected, "{name}: {people:?}");
        }
    }

    fn xorshift(mut state: u64) -> impl FnMut(usize) -> usize {
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        }
    }

    /// Red sa ovim visinama se ispretura, pa svako rešenje mora da ga vrati.
    fn round_trip(heights: &[i32], below: &mut impl FnMut(usize) -> usize) {
        let queue = describe(heights);
        let mut people = queue.clone();
        for i in (1..people.len()).rev() {
            people.swap(i, below(i + 1));
        }
        for (name, solve) in SOLUTIONS {
            assert!(solve(people.clone()) == queue, "{name}: {heights:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(
            &[[7, 0], [4, 4], [7, 1], [5, 0], [6, 1], [5, 2]],
            &[[5, 0], [7, 0], [5, 2], [6, 1], [4, 4], [7, 1]],
        );
        check(
            &[[6, 0], [5, 0], [4, 0], [3, 2], [2, 2], [1, 4]],
            &[[4, 0], [5, 0], [2, 2], [3, 2], [1, 4], [6, 0]],
        );
    }

    #[test]
    fn borders() {
        check(&[[0, 0]], &[[0, 0]]);
        check(&[[1_000_000, 0]], &[[1_000_000, 0]]);
        check(&[[5, 1], [5, 0]], &[[5, 0], [5, 1]]);
        check(&[[2, 0], [1, 0]], &[[1, 0], [2, 0]]);
        check(&[[1, 1], [2, 0]], &[[2, 0], [1, 1]]);
        check(&[[3, 2], [3, 0], [3, 1]], &[[3, 0], [3, 1], [3, 2]]);
    }

    /// Svi redovi do sedam ljudi sa visinama od 0 do 2.
    #[test]
    fn all_small() {
        let mut below = xorshift(0x9E37_79B9_7F4A_7C15);
        for n in 1..=7 {
            for code in 0..3_i32.pow(n) {
                let heights: Vec<i32> = (0..n).map(|i| code / 3_i32.pow(i) % 3).collect();
                round_trip(&heights, &mut below);
            }
        }
    }

    #[test]
    fn random() {
        let mut below = xorshift(0x2545_F491_4F6C_DD1D);
        for _ in 0..5_000 {
            let n = 1 + below(40);
            let top = [2, 5, 20, 1_000_001][below(4)];
            let heights: Vec<i32> = (0..n).map(|_| below(top) as i32).collect();
            round_trip(&heights, &mut below);
        }
    }

    /// Najviše ljudi: uzlazno, silazno, jednaki i nasumično.
    #[test]
    fn longest() {
        let mut below = xorshift(0x1234_5678_9ABC_DEF1);
        round_trip(&(0..2_000).collect::<Vec<_>>(), &mut below);
        round_trip(&(0..2_000).rev().collect::<Vec<_>>(), &mut below);
        round_trip(&[1_000_000; 2_000], &mut below);
        for top in [10, 1_000_001] {
            let heights: Vec<i32> = (0..2_000).map(|_| below(top) as i32).collect();
            round_trip(&heights, &mut below);
        }
    }
}
