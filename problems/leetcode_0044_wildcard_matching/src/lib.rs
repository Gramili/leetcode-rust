//! LeetCode 44: Wildcard Matching.
//! https://leetcode.com/problems/wildcard-matching/
//!
//! Da li obrazac `p` opisuje ceo tekst `s`? Upitnik odgovara bilo kom
//! jednom slovu, a zvezdica bilo kom nizu slova, i praznom.

pub mod dp_row;
pub mod last_star;
pub mod recursive;
pub mod star_pieces;

pub type Solver = fn(String, String) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("recursive", recursive::is_match),
    ("dp_row", dp_row::is_match),
    ("last_star", last_star::is_match),
    ("star_pieces", star_pieces::is_match),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, p: &str, expected: bool) {
        for (name, solve) in SOLUTIONS {
            let got = solve(s.to_string(), p.to_string());
            assert_eq!(got, expected, "{name}: s={s:?} p={p:?}");
        }
    }

    /// Nezavisno računanje: skup mesta u tekstu do kojih se stiže pošto se
    /// obradi jedan po jedan znak obrasca.
    fn reference(s: &str, p: &str) -> bool {
        let s = s.as_bytes();
        let mut reached = vec![false; s.len() + 1];
        reached[0] = true;
        for x in p.bytes() {
            if x == b'*' {
                // Od prvog dostignutog mesta nadalje je sve dostižno.
                for i in 1..=s.len() {
                    reached[i] |= reached[i - 1];
                }
            } else {
                for i in (1..=s.len()).rev() {
                    reached[i] = reached[i - 1] && (x == b'?' || x == s[i - 1]);
                }
                reached[0] = false;
            }
        }
        reached[s.len()]
    }

    #[test]
    fn leetcode_examples() {
        check("aa", "a", false);
        check("aa", "*", true);
        check("cb", "?a", false);
        check("adceb", "*a*b", true);
        check("acdcb", "a*c?b", false);
    }

    #[test]
    fn empty_text_or_pattern() {
        check("", "", true);
        check("", "*", true);
        check("", "***", true);
        check("", "?", false);
        check("", "*a*", false);
        check("a", "", false);
    }

    #[test]
    fn star_gives_back() {
        check("abcabx", "*abx", true); // prvo ab nije pravo
        check("aaa", "a*a", true);
        check("a", "a*a", false); // isto slovo ne sme dvaput
        check("abab", "*ab", true);
        check("abefcdgiescdfimde", "ab*cd?i*de", true);
        check("mississippi", "m??*ss*?i*pi", false);
    }

    /// Svi tekstovi od a i b do dužine 6 i svi obrasci do dužine 5.
    #[test]
    fn all_short_pairs() {
        fn words(letters: &[char], longest: usize) -> Vec<String> {
            let mut all = vec![String::new()];
            let mut from = 0;
            for _ in 0..longest {
                let to = all.len();
                for k in from..to {
                    for letter in letters {
                        all.push(format!("{}{letter}", all[k]));
                    }
                }
                from = to;
            }
            all
        }
        for p in &words(&['a', 'b', '?', '*'], 5) {
            for s in &words(&['a', 'b'], 6) {
                check(s, p, reference(s, p));
            }
        }
    }

    /// Komadi oko 64 i 128 znakova, gde se pokušaji sele u sledeći broj.
    #[test]
    fn pieces_longer_than_one_word() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state % limit as u64) as usize
        };
        for len in [1, 2, 63, 64, 65, 127, 128, 129, 200] {
            for _ in 0..20 {
                let s: String = (0..400)
                    .map(|_| if next(60) == 0 { 'b' } else { 'a' })
                    .collect();
                let from = next(400 - len);
                let mut piece: Vec<char> = s[from..from + len].chars().collect();
                piece[next(len)] = '?';
                if next(4) == 0 {
                    piece[next(len)] = 'b'; // možda više ne postoji
                }
                let piece: String = piece.into_iter().collect();
                for p in [
                    format!("*{piece}*"),
                    format!("*{piece}"),
                    format!("a*{piece}*b*"),
                ] {
                    let expected = reference(&s, &p);
                    for (name, solve) in &SOLUTIONS[1..] {
                        let got = solve(s.clone(), p.clone());
                        assert_eq!(got, expected, "{name}: s={s} p={p}");
                    }
                }
            }
        }
    }

    /// Granica zadatka, 2.000 znakova, bez ponavljanja posla u rekurziji.
    #[test]
    fn longest_allowed() {
        let (s, a) = ("a".repeat(2_000), "a".repeat(1_000));
        for (name, solve) in &SOLUTIONS[1..] {
            for (p, expected) in [(format!("*{a}b*"), false), (format!("*{a}*{a}"), true)] {
                assert_eq!(solve(s.clone(), p), expected, "{name}");
            }
        }
    }
}
