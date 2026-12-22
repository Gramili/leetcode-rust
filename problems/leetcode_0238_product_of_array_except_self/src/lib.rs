//! LeetCode 238: Product of Array Except Self.
//! https://leetcode.com/problems/product-of-array-except-self/
//!
//! Za svako mesto niza vrati proizvod svih ostalih brojeva, u O(n) i bez
//! deljenja. Niz ima od 2 do 10^5 brojeva, svaki od -30 do 30, a svaki
//! traženi proizvod staje u 32 bita.

pub mod brute_force;
pub mod in_place;
pub mod two_arrays;

pub type Solution = fn(Vec<i32>) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("brute_force", brute_force::product_except_self),
    ("two_arrays", two_arrays::product_except_self),
    ("in_place", in_place::product_except_self),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec()), expected, "{name}: {nums:?}");
        }
    }

    /// Uzor bez prelivanja: nule se broje, a ostalo množi u i128. `None`
    /// znači da neki odgovor ne staje u i32, pa zadatak takav niz ne daje.
    fn expected(nums: &[i32]) -> Option<Vec<i32>> {
        let zeros = nums.iter().filter(|x| **x == 0).count();
        if zeros > 1 {
            return Some(vec![0; nums.len()]);
        }
        let others = nums
            .iter()
            .filter(|x| **x != 0)
            .try_fold(1_i128, |p, &x| p.checked_mul(x.into()))?;
        nums.iter()
            .map(|&x| match (zeros, x) {
                (0, _) => i32::try_from(others / i128::from(x)).ok(),
                (_, 0) => i32::try_from(others).ok(),
                _ => Some(0),
            })
            .collect()
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 3, 4], &[24, 12, 8, 6]);
        check(&[-1, 1, 0, -3, 3], &[0, 0, 9, 0, 0]);
    }

    #[test]
    fn zeros_and_borders() {
        check(&[2, 5], &[5, 2]);
        check(&[0, 7], &[7, 0]);
        check(&[0, 0], &[0, 0]);
        check(&[3, 0, 4, 0, 5], &[0; 5]);
        check(&[-1, -1, -1], &[1, 1, 1]);
        check(&[30, 30, 30, 30, 30, 30], &[24_300_000; 6]);
    }

    /// Odgovori staju, a proizvod celog niza ili njegovog početka ne.
    #[test]
    fn intermediate_overflow() {
        // svaki odgovor je 2^30, a proizvod celog niza 2^31
        check(&[2; 31], &[1 << 30; 31]);

        // dve nule: između njih i pre njih proizvod sme da bude ogroman
        let mut nums = vec![30; 40];
        nums.extend([0, 7, 0]);
        nums.extend([29; 40]);
        check(&nums, &vec![0; 83]);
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
        let mut tried = 0;
        while tried < 20_000 {
            let n = 2 + below(12) as usize;
            let top = 1 + below(30) as i32;
            let nums: Vec<i32> = (0..n)
                .map(|_| below(2 * top as u64 + 1) as i32 - top)
                .collect();
            if let Some(answer) = expected(&nums) {
                check(&nums, &answer);
                tried += 1;
            }
        }
    }

    /// Najduži niz: skoro sve su jedinice i minus jedinice.
    #[test]
    fn longest() {
        let mut nums: Vec<i32> = (0..100_000)
            .map(|i| if i % 3 == 0 { -1 } else { 1 })
            .collect();
        for i in 0..6 {
            nums[i * 15_001] = 30;
        }
        let answer = expected(&nums).unwrap();
        assert_eq!(two_arrays::product_except_self(nums.clone()), answer);
        assert_eq!(in_place::product_except_self(nums), answer);
    }
}
