//! LeetCode 239: Sliding Window Maximum.
//! https://leetcode.com/problems/sliding-window-maximum/
//!
//! Prozor dužine k klizi po nizu sleva nadesno, za po jedno mesto. Vrati
//! najveći broj u svakom položaju prozora. Dužina niza je od 1 do 10⁵,
//! brojevi od −10⁴ do 10⁴, a k od 1 do dužine niza.

pub mod blocks;
pub mod brute_force;
pub mod lazy_heap;
pub mod monotone_queue;

pub type Solution = fn(Vec<i32>, i32) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("brute_force", brute_force::max_sliding_window),
    ("lazy_heap", lazy_heap::max_sliding_window),
    ("monotone_queue", monotone_queue::max_sliding_window),
    ("blocks", blocks::max_sliding_window),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], k: i32, expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec(), k), expected, "{name}: {nums:?}, {k}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 3, -1, -3, 5, 3, 6, 7], 3, &[3, 3, 5, 5, 6, 7]);
        check(&[1], 1, &[1]);
    }

    #[test]
    fn edges() {
        // k = 1 vraća sam niz, a k = n jedan broj.
        check(&[4, -2, 9, 0], 1, &[4, -2, 9, 0]);
        check(&[4, -2, 9, 0], 4, &[9]);
        // Jednaki: kad stariji izađe, noviji mora da ostane.
        check(&[5, 5, 1, 1, 5], 2, &[5, 5, 1, 5]);
        check(&[7; 6], 3, &[7; 4]);
        // Najveći izlazi baš kad prozor ode sa njega.
        check(&[9, 1, 2, 3], 3, &[9, 3]);
        // Svi negativni, do granice iz zadatka.
        check(
            &[-10_000, -9_999, -10_000, -10_000],
            2,
            &[-9_999, -9_999, -10_000],
        );
        // Poslednji blok je kraći od k.
        check(&[1, 2, 3, 4, 3, 2, 1], 3, &[3, 4, 4, 4, 3]);
    }

    #[test]
    fn largest_inputs() {
        let n = 100_000;
        let rising: Vec<i32> = (0..n).map(|i| i / 5 - 10_000).collect();
        let falling: Vec<i32> = rising.iter().rev().copied().collect();
        for k in [1, 2, n / 2, n - 1, n] {
            let at = k as usize - 1;
            // U rastućem je najveći poslednji u prozoru, u opadajućem prvi.
            for (name, solve) in SOLUTIONS {
                // Gruba sila bi za n / 2 imala 2,5 milijardi koraka.
                if name == "brute_force" && k == n / 2 {
                    continue;
                }
                assert!(solve(rising.clone(), k) == rising[at..], "{name} {k}");
                let count = falling.len() - at;
                assert!(solve(falling.clone(), k) == falling[..count], "{name} {k}");
            }
        }
    }

    #[test]
    fn random_against_definition() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for _ in 0..4_000 {
            // Malo različitih vrednosti, pa ima mnogo jednakih.
            let range = 1 + next(20);
            let nums: Vec<i32> = (0..1 + next(40)).map(|_| next(range) as i32 - 10).collect();
            let k = 1 + next(nums.len());
            let expected: Vec<i32> = (0..=nums.len() - k)
                .map(|from| *nums[from..from + k].iter().max().unwrap())
                .collect();
            check(&nums, k as i32, &expected);
        }
    }
}
