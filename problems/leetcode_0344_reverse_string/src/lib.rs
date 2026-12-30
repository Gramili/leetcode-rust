//! LeetCode 344: Reverse String.
//! https://leetcode.com/problems/reverse-string/
//!
//! Niz znakova treba obrnuti u njemu samom, uz O(1) dodatne memorije.
//! Niz ima od 1 do 10^5 znakova, a svi su ASCII znakovi koji se mogu
//! ispisati.

// Potpis zadaje LeetCode, pa ostaje &mut Vec, iako bi isečak bio dovoljan.
#![allow(clippy::ptr_arg)]

pub mod recursion;
pub mod second_array;
pub mod two_pointers;

pub type Solution = fn(&mut Vec<char>);

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("second_array", second_array::reverse_string),
    ("recursion", recursion::reverse_string),
    ("two_pointers", two_pointers::reverse_string),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(text: &str, expected: &str) {
        let expected: Vec<char> = expected.chars().collect();
        for (name, solve) in SOLUTIONS {
            let mut s: Vec<char> = text.chars().collect();
            let place = s.as_ptr();
            solve(&mut s);
            assert_eq!(s, expected, "{name}: {text:?}");
            // Niz je ostao na istom mestu u memoriji: nije podmetnut nov.
            assert_eq!(s.as_ptr(), place, "{name}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check("hello", "olleh");
        check("Hannah", "hannaH");
    }

    /// Prazan niz zadatak ne daje, ali rešenja ga podnose.
    #[test]
    fn shortest() {
        check("", "");
        check("a", "a");
        check("ab", "ba");
        check("abc", "cba");
        check("a b!", "!b a");
    }

    /// Uzor je mesto po mesto: znak sa mesta i mora na n - 1 - i.
    fn check_places(s: &[char], solve: Solution, name: &str) {
        let mut got = s.to_vec();
        solve(&mut got);
        assert_eq!(got.len(), s.len());
        for (i, c) in s.iter().enumerate() {
            assert_eq!(got[s.len() - 1 - i], *c, "{name}: mesto {i}");
        }
        solve(&mut got);
        assert_eq!(got, s, "{name}: dva obrtanja vraćaju početak");
    }

    #[test]
    fn random() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..5_000 {
            let n = below(40);
            let s: Vec<char> = (0..n).map(|_| char::from(32 + below(95) as u8)).collect();
            for (name, solve) in SOLUTIONS {
                check_places(&s, solve, name);
            }
        }
    }

    /// Najduži niz, paran i neparan. U razvojnoj verziji je rekurzija
    /// duboka 50.000 poziva, pa test traži nit sa većim stack-om.
    #[test]
    fn longest() {
        let big_stack = std::thread::Builder::new().stack_size(64 << 20);
        let run = || {
            for n in [99_999_u32, 100_000] {
                let s: Vec<char> = (0..n).map(|i| char::from(32 + (i % 95) as u8)).collect();
                for (name, solve) in SOLUTIONS {
                    check_places(&s, solve, name);
                }
            }
        };
        big_stack.spawn(run).unwrap().join().unwrap();
    }
}
