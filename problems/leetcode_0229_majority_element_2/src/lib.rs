//! LeetCode 229: Majority Element II.
//! https://leetcode.com/problems/majority-element-ii/
//!
//! Vrati sve vrednosti koje se u nizu javljaju više od n/3 puta, bilo kojim
//! redom. Dužina je od 1 do 5 · 10⁴, brojevi od −10⁹ do 10⁹. Dodatno se
//! traži O(n) vremena i O(1) memorije.

pub mod hash_count;
pub mod sorted_spots;
pub mod two_votes;

pub type Solution = fn(Vec<i32>) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("hash_count", hash_count::majority_element),
    ("sorted_spots", sorted_spots::majority_element),
    ("two_votes", two_votes::majority_element),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Redosled odgovora nije zadat, pa se porede uređeni.
    fn check(nums: &[i32], expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            let mut got = solve(nums.to_vec());
            got.sort_unstable();
            assert_eq!(got, expected, "{name}: {nums:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[3, 2, 3], &[3]);
        check(&[1], &[1]);
        check(&[1, 2], &[1, 2]);
    }

    #[test]
    fn exactly_a_third_is_not_enough() {
        check(&[1, 2, 3], &[]);
        check(&[1, 1, 2, 2, 3, 3], &[]);
        check(&[1, 2, 2, 3, 2, 1, 4, 1, 2, 3, 2, 1], &[2]);
        check(&[1, 1, 2, 2, 3], &[1, 2]);
    }

    #[test]
    fn same_value_once() {
        // Nula je i početna vrednost oba mesta u glasanju.
        check(&[0], &[0]);
        check(&[0, 0, 0], &[0]);
        check(&[7, 0, 0], &[0]);
        check(&[2, 2], &[2]);
        // Drugi kandidat dobija glas dok je prvo mesto prazno.
        check(&[1, 2, 2, 3, 2], &[2]);
    }

    #[test]
    fn largest_input() {
        let n = 50_000;
        let third = n / 3 + 1;
        let mut nums: Vec<i32> = (0..n as i32).collect();
        check(&nums, &[]);
        nums[..third].fill(1_000_000_000);
        nums[n - third..].fill(-1_000_000_000);
        check(&nums, &[-1_000_000_000, 1_000_000_000]);
        // Jedan manje: tačno 16.666, a treba više od 16.666,67.
        nums[0] = 5;
        check(&nums, &[-1_000_000_000]);
    }

    /// Kako radi zamena redosleda provera: isti kandidat zauzme oba mesta.
    /// Stranica koristi baš ovaj primer.
    #[test]
    fn empty_place_first_is_wrong() {
        let nums = [1, 2, 2, 3, 2];
        let (mut a, mut b) = ((0, 0), (0, 0));
        for x in nums {
            if a.1 == 0 {
                a = (x, 1);
            } else if b.1 == 0 {
                b = (x, 1);
            } else if x == a.0 {
                a.1 += 1;
            } else if x == b.0 {
                b.1 += 1;
            } else {
                a.1 -= 1;
                b.1 -= 1;
            }
        }
        assert_eq!((a, b), ((2, 1), (2, 1)));
    }

    #[test]
    fn random_against_definition() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = move |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..20_000 {
            let top = 1 + next(5);
            let nums: Vec<i32> = (0..1 + next(14)).map(|_| next(top) as i32 - 1).collect();
            let expected: Vec<i32> = (-1..5)
                .filter(|x| 3 * nums.iter().filter(|&y| y == x).count() > nums.len())
                .collect();
            check(&nums, &expected);
        }
    }
}
