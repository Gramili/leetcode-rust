//! LeetCode 459: Repeated Substring Pattern.
//! https://leetcode.com/problems/repeated-substring-pattern/
//!
//! Da li tekst može da se dobije tako što se neki njegov deo ponovi dva
//! ili više puta. Tekst ima od 1 do 10.000 malih engleskih slova.

pub mod divisors;
pub mod doubled;
pub mod kmp;
pub mod primes;

pub type Solver = fn(String) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("divisors", divisors::repeated_substring_pattern),
    ("doubled", doubled::repeated_substring_pattern),
    ("kmp", kmp::repeated_substring_pattern),
    ("primes", primes::repeated_substring_pattern),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(s.to_string()), expected, "{name}: {s:.40}");
        }
    }

    /// Po definiciji: neki kraći početak, ponovljen, daje baš ovaj tekst.
    fn by_definition(s: &str) -> bool {
        (1..s.len()).any(|len| {
            let times = s.len() / len;
            s[..len].repeat(times) == s
        })
    }

    #[test]
    fn leetcode_examples() {
        check("abab", true);
        check("aba", false);
        check("abcabcabcabc", true);
    }

    #[test]
    fn edges() {
        check("a", false); // jednom nije ponavljanje
        check("aa", true);
        check("ab", false);
        check("aaaaaaa", true); // prost broj slova
        check("ababa", false); // period 2 postoji, ali ne deli 5
        check("abaababaab", true); // abaab dvaput
        check("abaabaab", false); // period 3, a slova je 8
        check("aabaaaba", true);
        check("aaaab", false);
    }

    /// Svi tekstovi do 14 slova nad dva slova, i do 8 nad tri.
    #[test]
    fn every_short_text() {
        for (letters, longest) in [(2_usize, 14), (3, 8)] {
            for n in 1..=longest {
                for code in 0..letters.pow(n) {
                    let mut left = code;
                    let s: String = (0..n)
                        .map(|_| {
                            let letter = char::from(b'a' + (left % letters) as u8);
                            left /= letters;
                            letter
                        })
                        .collect();
                    check(&s, by_definition(&s));
                }
            }
        }
    }

    /// Najduži tekst, i 9.240 slova: 64 delioca i pet prostih.
    #[test]
    fn longest() {
        for n in [10_000, 9_973, 9_240] {
            check(&"a".repeat(n), true);
            check(&format!("{}b", "a".repeat(n - 1)), false);
            check(&format!("b{}", "a".repeat(n - 1)), false);
        }
        check(&format!("{}b", "a".repeat(4_999)).repeat(2), true);
        check(&format!("{}b", "a".repeat(1_319)).repeat(7), true);
        check(&format!("{}ba", "ab".repeat(4_999)), false);
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 11) as usize % limit
        };
        for _ in 0..20_000 {
            let letters = 1 + below(3);
            let (len, times) = (1 + below(12), 1 + below(6));
            let part: String = (0..len)
                .map(|_| char::from(b'a' + below(letters) as u8))
                .collect();
            let mut s = part.repeat(times);
            check(&s, by_definition(&s));
            if times > 1 {
                assert!(by_definition(&s));
            }
            // Jedno slovo zamenjeno negde u tekstu.
            let at = below(s.len());
            s.replace_range(at..=at, "z");
            check(&s, by_definition(&s));
        }
    }

    /// Tvrdnja sa stranice: najmanje mesto pogotka u udvojenom tekstu,
    /// najmanji period i najkraći deo su isti broj kad tekst jeste ponovljen.
    #[test]
    fn first_hit_is_the_shortest_part() {
        for (s, len) in [("abaabaabaaba", 3), ("aaaa", 1), ("abab", 2), ("aba", 3)] {
            let doubled = s.repeat(2);
            assert_eq!(doubled[1..].find(s).unwrap() + 1, len);
        }
        // Kad nije ponovljen, period može da bude kraći, ali prvi pogodak je n.
        assert_eq!("ababaababa"[1..].find("ababa"), Some(4));
    }

    /// Tvrdnje sa stranice o broju delilaca do 10.000.
    #[test]
    fn how_many_lengths() {
        let divisors = |n: usize| (1..n).filter(|d| n.is_multiple_of(*d)).count();
        let primes = |n: usize| {
            let prime = |p: usize| (2..p).all(|d| !p.is_multiple_of(d));
            (2..=n).filter(|&p| n.is_multiple_of(p) && prime(p)).count()
        };
        assert_eq!((1..=10_000).map(divisors).max(), Some(63));
        assert_eq!(divisors(9_240), 63);
        assert_eq!(primes(9_240), 5);
        assert_eq!((divisors(10_000), primes(10_000)), (24, 2));
        // 2 · 3 · 5 · 7 · 11 · 13 je već preko granice, pa ih je najviše 5.
        assert_eq!([2, 3, 5, 7, 11, 13].iter().product::<usize>(), 30_030);
    }
}
