//! LeetCode 442: Find All Duplicates in an Array.
//! https://leetcode.com/problems/find-all-duplicates-in-an-array/
//!
//! Niz ima n brojeva od 1 do n, i svaki se javlja jednom ili dvaput. Vrati
//! one koji se javljaju dvaput, bilo kojim redom, u O(n) i sa O(1) dodatne
//! memorije pored odgovora. Važi 1 <= n <= 10^5.

pub mod own_place;
pub mod seen_table;
pub mod sign_marks;
pub mod sorting;

pub type Solution = fn(Vec<i32>) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("sorting", sorting::find_duplicates),
    ("seen_table", seen_table::find_duplicates),
    ("own_place", own_place::find_duplicates),
    ("sign_marks", sign_marks::find_duplicates),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Redosled odgovora je slobodan, pa se pre poređenja uredi.
    fn check(nums: &[i32], expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            let mut answer = solve(nums.to_vec());
            answer.sort_unstable();
            assert_eq!(answer, expected, "{name}: {nums:?}");
        }
    }

    /// Prost oblik: za svaku vrednost ceo niz.
    fn brute_force(nums: &[i32]) -> Vec<i32> {
        let count = |v: i32| nums.iter().filter(|&&x| x == v).count();
        (1..=nums.len() as i32).filter(|&v| count(v) == 2).collect()
    }

    fn below(state: &mut u64, limit: usize) -> usize {
        *state ^= *state << 13;
        *state ^= *state >> 7;
        *state ^= *state << 17;
        ((*state >> 20) % limit as u64) as usize
    }

    /// Ispravan niz od n brojeva u kom se `twice` njih javlja dvaput.
    fn build(n: usize, twice: usize, state: &mut u64) -> (Vec<i32>, Vec<i32>) {
        let mut values: Vec<i32> = (1..=n as i32).collect();
        for i in (1..n).rev() {
            values.swap(i, below(state, i + 1));
        }
        let mut answer = values[..twice].to_vec();
        values.truncate(n - twice);
        values.extend_from_slice(&answer);
        for i in (1..n).rev() {
            values.swap(i, below(state, i + 1));
        }
        answer.sort_unstable();
        (values, answer)
    }

    #[test]
    fn leetcode_examples() {
        check(&[4, 3, 2, 7, 8, 2, 3, 1], &[2, 3]);
        check(&[1, 1, 2], &[1]);
        check(&[1], &[]);
    }

    #[test]
    fn borders() {
        check(&[1, 1], &[1]);
        check(&[2, 2], &[2]);
        check(&[1, 2], &[]);
        check(&[2, 1], &[]);
        // drugi primerak je na mestu koje je već dobilo minus
        check(&[2, 2, 1], &[2]);
        check(&[4, 4, 3, 3], &[3, 4]);
        check(&[3, 1, 3, 4, 2], &[3]);
    }

    /// Svaki ispravan niz do n = 7.
    #[test]
    fn every_input() {
        for n in 1..=7_usize {
            for code in 0..n.pow(n as u32) {
                let digit = |i: u32| (code / n.pow(i) % n) as i32 + 1;
                let nums: Vec<i32> = (0..n as u32).map(digit).collect();
                let most = (1..=n as i32).map(|v| nums.iter().filter(|x| **x == v).count());
                if most.max() <= Some(2) {
                    check(&nums, &brute_force(&nums));
                }
            }
        }
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for round in 0..5_000 {
            let n = 1 + round % 90;
            let twice = below(&mut state, n / 2 + 1);
            let (nums, answer) = build(n, twice, &mut state);
            assert_eq!(brute_force(&nums), answer);
            check(&nums, &answer);
        }
    }

    #[test]
    fn longest() {
        let mut state = 7;
        for twice in [0, 1, 20_000, 50_000] {
            let (mut nums, answer) = build(100_000, twice, &mut state);
            check(&nums, &answer);
            nums.sort_unstable();
            check(&nums, &answer);
            nums.reverse();
            check(&nums, &answer);
        }
    }

    /// Tvrdnja sa stranice: posle označavanja `abs` vraća polazni niz, i
    /// kad se svaka oznaka samo okreće, bez provere.
    #[test]
    fn marks_can_be_erased() {
        let mut state = 11;
        let (nums, answer) = build(1_000, 300, &mut state);
        let mut marked = nums.clone();
        let mut twice = Vec::new();
        for i in 0..marked.len() {
            let value = marked[i].abs();
            let mark = &mut marked[value as usize - 1];
            *mark = -*mark;
            if *mark > 0 {
                twice.push(value);
            }
        }
        twice.sort_unstable();
        assert_eq!(twice, answer);
        assert_ne!(marked, nums);
        marked.iter_mut().for_each(|x| *x = x.abs());
        assert_eq!(marked, nums);
    }
}
