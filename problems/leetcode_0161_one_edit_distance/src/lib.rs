//! LeetCode 161: One Edit Distance (premium).
//! https://leetcode.com/problems/one-edit-distance/
//!
//! Data su dva teksta `s` i `t`. Vrati `true` ako se jedan dobija od drugog
//! tačno jednom izmenom: umetanjem, brisanjem ili zamenom jednog znaka.

pub mod edit_distance_dp;
pub mod every_position;
pub mod first_mismatch;
pub mod prefix_suffix;

pub type Solver = fn(String, String) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("edit_distance_dp", edit_distance_dp::is_one_edit_distance),
    ("every_position", every_position::is_one_edit_distance),
    ("prefix_suffix", prefix_suffix::is_one_edit_distance),
    ("first_mismatch", first_mismatch::is_one_edit_distance),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, t: &str, expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(s.into(), t.into()), expected, "{name}: {s:?} {t:?}");
            // izmena važi u oba smera
            assert_eq!(solve(t.into(), s.into()), expected, "{name}: {t:?} {s:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check("ab", "acb", true);
        check("", "", false);
        check("1203", "1213", true);
    }

    #[test]
    fn equal_is_zero_edits() {
        check("a", "a", false);
        check("abcXYZ09", "abcXYZ09", false);
    }

    #[test]
    fn empty_and_single() {
        check("", "a", true);
        check("", "ab", false);
        check("a", "b", true);
        check("a", "A", true);
    }

    #[test]
    fn edit_at_ends() {
        check("abc", "abcd", true);
        check("abc", "xabc", true);
        check("abc", "abx", true);
        check("abc", "xbc", true);
        check("abc", "ac", true);
    }

    #[test]
    fn two_edits() {
        check("abc", "axy", false);
        check("ab", "ba", false);
        check("abc", "bcd", false);
        check("abcd", "ab", false);
        check("teacher", "detacher", false);
        check("aab", "abb", true);
    }

    /// Puna tabela za 10.000 znakova u probnom prevodu traje predugo, pa se
    /// ovde preskače; isti slučajevi su joj provereni na kraćim tekstovima.
    fn check_fast(s: &str, t: &str, expected: bool) {
        for (name, solve) in &SOLUTIONS[1..] {
            assert_eq!(solve(s.into(), t.into()), expected, "{name}");
            assert_eq!(solve(t.into(), s.into()), expected, "{name}");
        }
    }

    #[test]
    fn longest_inputs() {
        let s: String = (0..10_000)
            .map(|i| char::from(b'a' + (i % 26) as u8))
            .collect();
        let mut t = s.clone();
        t.replace_range(9_999..10_000, "Z");
        check_fast(&s, &t, true);
        check_fast(&s, &s[1..], true);
        check_fast(&s, &s[..9_999], true);
        check_fast(&s, &s[1..9_999], false);
        check_fast(&s, &s, false);
    }

    /// Svi parovi tekstova do 5 znakova nad azbukom {a, b}, prema punoj
    /// tabeli rastojanja izmene.
    #[test]
    fn every_short_pair() {
        let all: Vec<String> = (0..=5)
            .flat_map(|len| {
                (0..1_u32 << len).map(move |code| {
                    (0..len)
                        .map(|i| if code >> i & 1 == 1 { 'b' } else { 'a' })
                        .collect()
                })
            })
            .collect();
        for s in &all {
            for t in &all {
                let expected = edit_distance_dp::is_one_edit_distance(s.clone(), t.clone());
                for (name, solve) in SOLUTIONS {
                    assert_eq!(solve(s.clone(), t.clone()), expected, "{name}: {s:?} {t:?}");
                }
            }
        }
    }

    /// Slučajni dugi tekstovi sa jednom ili dve izmene.
    #[test]
    fn random_edits() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut next = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state % limit as u64) as usize
        };
        for _ in 0..300 {
            let n = 1 + next(60);
            let s: String = (0..n).map(|_| char::from(b'a' + next(3) as u8)).collect();
            let mut t = s.clone().into_bytes();
            for _ in 0..1 + next(2) {
                let at = next(t.len() + 1);
                match next(3) {
                    0 if at < t.len() => t[at] = b'a' + next(3) as u8,
                    1 if at < t.len() => {
                        t.remove(at);
                    }
                    _ => t.insert(at, b'a' + next(3) as u8),
                }
            }
            let t = String::from_utf8(t).unwrap();
            let expected = edit_distance_dp::is_one_edit_distance(s.clone(), t.clone());
            check(&s, &t, expected);
        }
    }
}
