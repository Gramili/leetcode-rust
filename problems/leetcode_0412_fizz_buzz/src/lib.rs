//! LeetCode 412: Fizz Buzz.
//! https://leetcode.com/problems/fizz-buzz/
//!
//! Za brojeve od 1 do n vrati tekstove: „Fizz“ za deljive sa 3, „Buzz“ za
//! deljive sa 5, „FizzBuzz“ za deljive i sa 3 i sa 5, a za ostale sam broj.
//! n je od 1 do 10^4.

pub mod counters;
pub mod parts;
pub mod pattern;
pub mod remainders;

pub type Solution = fn(i32) -> Vec<String>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("remainders", remainders::fizz_buzz),
    ("parts", parts::fizz_buzz),
    ("counters", counters::fizz_buzz),
    ("pattern", pattern::fizz_buzz),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Uzor bez ostataka: sve su brojevi, pa se reči upišu na višekratnike.
    fn expected(n: usize) -> Vec<String> {
        let mut all: Vec<String> = (1..=n).map(|i| i.to_string()).collect();
        for (step, word) in [(3, "Fizz"), (5, "Buzz"), (15, "FizzBuzz")] {
            for slot in all.iter_mut().skip(step - 1).step_by(step) {
                *slot = word.to_string();
            }
        }
        all
    }

    fn check(n: i32, answer: &[&str]) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(n), answer, "{name}: {n}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(3, &["1", "2", "Fizz"]);
        check(5, &["1", "2", "Fizz", "4", "Buzz"]);
        check(
            15,
            &[
                "1", "2", "Fizz", "4", "Buzz", "Fizz", "7", "8", "Fizz", "Buzz", "11", "Fizz",
                "13", "14", "FizzBuzz",
            ],
        );
    }

    #[test]
    fn smallest() {
        check(1, &["1"]);
        check(2, &["1", "2"]);
    }

    /// Svako n do 1.000: kraj pada na svako mesto obrasca.
    #[test]
    fn every_small_n() {
        for n in 1..=1_000 {
            let answer = expected(n);
            for (name, solve) in SOLUTIONS {
                assert_eq!(solve(n as i32), answer, "{name}: {n}");
            }
        }
    }

    #[test]
    fn largest() {
        let answer = expected(10_000);
        assert_eq!(answer[9_999], "Buzz");
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(10_000), answer, "{name}");
        }
    }
}
