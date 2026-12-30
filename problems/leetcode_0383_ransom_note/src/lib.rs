//! LeetCode 383: Ransom Note.
//! https://leetcode.com/problems/ransom-note/
//!
//! Da li se poruka može sastaviti od slova izvora, ako svako slovo izvora
//! sme da se upotrebi jednom. Oba teksta imaju od 1 do 10^5 malih
//! engleskih slova.

pub mod cross_out;
pub mod note_counts;
pub mod sorting;
pub mod source_counts;

pub type Solution = fn(String, String) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("cross_out", cross_out::can_construct),
    ("sorting", sorting::can_construct),
    ("source_counts", source_counts::can_construct),
    ("note_counts", note_counts::can_construct),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(note: &str, source: &str, expected: bool) {
        for (name, solve) in SOLUTIONS {
            let got = solve(note.to_string(), source.to_string());
            assert_eq!(got, expected, "{name}: {note} {source}");
        }
    }

    /// Uzor: svako slovo prebrojano posebno, u oba teksta.
    fn expected(note: &str, source: &str) -> bool {
        ('a'..='z').all(|c| note.matches(c).count() <= source.matches(c).count())
    }

    #[test]
    fn leetcode_examples() {
        check("a", "b", false);
        check("aa", "ab", false);
        check("aa", "aab", true);
    }

    #[test]
    fn borders() {
        check("a", "a", true);
        check("z", "az", true);
        check("a", "za", true);
        check("az", "za", true);
        check("zz", "az", false);
        // poruka duža od izvora, iako sva slova postoje
        check("aab", "ab", false);
        check("abc", "a", false);
        // ponestane tek na poslednjem slovu poruke
        check("sovas", "vosaaa", false);
        // van ograničenja, ali odgovor je jasan
        check("", "a", true);
        check("", "", true);
        check("a", "", false);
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
        let mut found = [0; 2];
        for _ in 0..40_000 {
            let (n, m, letters) = (1 + below(8), 1 + below(20), 1 + below(26));
            let mut word = |n: usize| -> String {
                (0..n)
                    .map(|_| char::from(b'a' + below(letters) as u8))
                    .collect()
            };
            let (note, source) = (word(n), word(m));
            let answer = expected(&note, &source);
            found[usize::from(answer)] += 1;
            check(&note, &source, answer);
        }
        assert!(found[0] > 5_000 && found[1] > 5_000, "{found:?}");
    }

    #[test]
    fn longest() {
        let n = 100_000;
        let source: String = (0..n).map(|i| char::from(b'a' + (i % 26) as u8)).collect();
        let note: String = source.chars().rev().collect();
        check(&note, &source, true);
        // jedno slovo previše, na samom kraju poruke
        let other = format!("{}{}", &note[..n - 1], 'b');
        check(&other, &source, false);
        check(&"z".repeat(n), &"z".repeat(n), true);
        check(&"z".repeat(n), &"z".repeat(n - 1), false);
        check("z", &format!("{}z", "a".repeat(n - 1)), true);
    }

    /// Najgore za precrtavanje: traženo slovo je uvek iza polovine izvora.
    #[test]
    fn far_letters() {
        let half = 5_000;
        let source = format!("{}{}", "b".repeat(half), "a".repeat(half));
        check(&"a".repeat(half), &source, true);
        check(&"a".repeat(half + 1), &source, false);
    }
}
