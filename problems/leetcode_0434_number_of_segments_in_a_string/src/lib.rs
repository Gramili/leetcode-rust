//! LeetCode 434: Number of Segments in a String.
//! https://leetcode.com/problems/number-of-segments-in-a-string/
//!
//! Koliko reči ima tekst, ako je reč svaki neprekidan niz znakova koji nisu
//! razmak? Tekst ima do 300 znakova (slova, cifre i interpunkcija), može da
//! bude i prazan, a jedini razmak u njemu je običan `' '`.

pub mod split_words;
pub mod two_states;
pub mod word_starts;

pub type Solver = fn(String) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("split_words", split_words::count_segments),
    ("two_states", two_states::count_segments),
    ("word_starts", word_starts::count_segments),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(s.to_string()), expected, "{name}: {s:?}");
        }
    }

    /// Prost uzor: deli na svakom razmaku i broji samo neprazne delove.
    fn reference(s: &str) -> i32 {
        s.split(' ').filter(|part| !part.is_empty()).count() as i32
    }

    #[test]
    fn leetcode_examples() {
        check("Hello, my name is John", 5);
        check("Hello", 1);
    }

    #[test]
    fn nothing_to_count() {
        check("", 0);
        check(" ", 0);
        check("       ", 0);
    }

    #[test]
    fn spaces_at_the_ends_and_in_the_middle() {
        check(" a", 1);
        check("a ", 1);
        check("  a  b  ", 2);
        check(", , , ,        a, eaefa", 6);
    }

    /// Podela na svakom razmaku broji i prazne delove.
    #[test]
    fn plain_split_is_wrong() {
        for (s, wrong, right) in [("", 1, 0), (" ", 2, 0), ("a  b", 3, 2), ("a b ", 3, 2)] {
            assert_eq!(s.split(' ').count(), wrong, "{s:?}");
            check(s, right);
        }
    }

    #[test]
    fn every_allowed_sign_belongs_to_a_word() {
        let signs = "!@#$%^&*()_+-=',.:";
        check(signs, 1);
        for sign in signs.chars() {
            check(&format!("{sign} {sign}"), 2);
        }
    }

    /// Svi tekstovi od slova i razmaka do dužine 14.
    #[test]
    fn all_short_texts() {
        for n in 0..=14 {
            for mask in 0..1_u32 << n {
                let s: String = (0..n)
                    .map(|i| if mask >> i & 1 == 1 { 'x' } else { ' ' })
                    .collect();
                check(&s, reference(&s));
            }
        }
    }

    #[test]
    fn largest_and_random() {
        check(&"a".repeat(300), 1);
        check(&" ".repeat(300), 0);
        check(&"a ".repeat(150), 150);
        check(&" a".repeat(150), 150);
        // Najduži tekst čiji broj reči sigurno staje u u16 iz word_starts.
        check(&"a ".repeat(65_535), 65_535);
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..20_000 {
            let (n, gap) = (next(301), 1 + next(9));
            let s: String = (0..n)
                .map(|_| match next(10) {
                    roll if roll < gap => ' ',
                    _ => b"abZ09,.:'!-"[next(11) as usize] as char,
                })
                .collect();
            check(&s, reference(&s));
        }
    }
}
