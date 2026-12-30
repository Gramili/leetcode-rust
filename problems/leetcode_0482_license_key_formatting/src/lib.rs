//! LeetCode 482: License Key Formatting.
//! https://leetcode.com/problems/license-key-formatting/
//!
//! Ključ od slova, cifara i crtica treba zapisati velikim slovima, u
//! grupama od po k znakova razdvojenim crticom. Samo prva grupa sme da bude
//! kraća, ali ne prazna. Tekst ima do 10^5 znakova, a k je do 10^4.

pub mod collect_groups;
pub mod first_group;
pub mod from_end;

pub type Solution = fn(String, i32) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("collect_groups", collect_groups::license_key_formatting),
    ("first_group", first_group::license_key_formatting),
    ("from_end", from_end::license_key_formatting),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, k: i32, expected: &str) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(s.to_string(), k), expected, "{name}: {s:?}, {k}");
        }
    }

    /// Uzor: crtica ide ispred znaka iza kog, zajedno sa njim, ostaje broj
    /// znakova deljiv sa k.
    fn expected(s: &str, k: usize) -> String {
        let clean: Vec<char> = s.chars().filter(|c| *c != '-').collect();
        let mut out = String::new();
        for (i, c) in clean.iter().enumerate() {
            if i > 0 && (clean.len() - i).is_multiple_of(k) {
                out.push('-');
            }
            out.push(c.to_ascii_uppercase());
        }
        out
    }

    #[test]
    fn leetcode_examples() {
        check("5F3Z-2e-9-w", 4, "5F3Z-2E9W");
        check("2-5g-3-J", 2, "2-5G-3J");
    }

    #[test]
    fn only_dashes() {
        check("-", 1, "");
        check("---", 3, "");
    }

    #[test]
    fn borders() {
        check("a", 1, "A");
        check("--a-a-a-a--", 2, "AA-AA");
        check("abc", 1, "A-B-C");
        // k veće od broja znakova: jedna grupa, bez crtice
        check("a-b-c", 10_000, "ABC");
        check("abc", 3, "ABC");
        check("abcd", 3, "A-BCD");
        check("0z9Z", 4, "0Z9Z");
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        };
        for _ in 0..20_000 {
            let n = 1 + below(24);
            let dashes = below(8);
            let s: String = (0..n)
                .map(|_| {
                    if below(8) < dashes {
                        '-'
                    } else {
                        char::from(b"abcxyzABCXYZ0189"[below(16)])
                    }
                })
                .collect();
            let k = 1 + below(12);
            check(&s, k as i32, &expected(&s, k));
        }
    }

    #[test]
    fn longest() {
        let s = "aB3-x".repeat(20_000);
        for k in [1, 2, 7, 80, 9_999, 10_000] {
            check(&s, k, &expected(&s, k as usize));
        }
        check(&"-".repeat(100_000), 5, "");
    }
}
