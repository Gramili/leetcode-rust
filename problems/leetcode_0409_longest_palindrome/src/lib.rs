//! LeetCode 409: Longest Palindrome.
//! https://leetcode.com/problems/longest-palindrome/
//!
//! Kolika je dužina najdužeg palindroma koji može da se složi od slova
//! teksta. Tekst ima od 1 do 2000 malih i velikih engleskih slova, a `a` i
//! `A` su različita slova.

pub mod letter_counts;
pub mod parity_mask;
pub mod waiting_set;

pub type Solution = fn(String) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("waiting_set", waiting_set::longest_palindrome),
    ("letter_counts", letter_counts::longest_palindrome),
    ("parity_mask", parity_mask::longest_palindrome),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(s.to_string()), expected, "{name}: {s}");
        }
    }

    /// Uzor po definiciji: proba sve izbore slova u svim redosledima.
    fn expected(s: &str) -> i32 {
        fn extend(letters: &[u8], used: &mut Vec<bool>, text: &mut Vec<u8>) -> i32 {
            let own = text.iter().eq(text.iter().rev());
            let mut best = if own { text.len() as i32 } else { 0 };
            for i in 0..letters.len() {
                if !used[i] {
                    used[i] = true;
                    text.push(letters[i]);
                    best = best.max(extend(letters, used, text));
                    text.pop();
                    used[i] = false;
                }
            }
            best
        }
        extend(s.as_bytes(), &mut vec![false; s.len()], &mut Vec::new())
    }

    /// Prostiji oblik za duže tekstove: uredi slova, pa skidaj parove.
    fn by_sorting(s: &str) -> i32 {
        let mut letters = s.as_bytes().to_vec();
        letters.sort_unstable();
        let (mut i, mut length) = (0, 0);
        while i + 1 < letters.len() {
            let pair = letters[i] == letters[i + 1];
            length += if pair { 2 } else { 0 };
            i += if pair { 2 } else { 1 };
        }
        length + i32::from(length < s.len() as i32)
    }

    #[test]
    fn leetcode_examples() {
        check("abccccdd", 7);
        check("a", 1);
    }

    #[test]
    fn upper_and_lower_case_differ() {
        check("Aa", 1);
        check("AaAa", 4);
        check("aA", 1);
        check("AZaz", 1);
        check("zzZ", 3);
    }

    #[test]
    fn only_one_letter_in_the_middle() {
        check("abc", 1);
        check("aaabbb", 5);
        check("aaabbbccc", 7);
        check("aabb", 4);
        check("aaaaa", 5);
    }

    #[test]
    fn whole_alphabet() {
        let abc: String = ('a'..='z').chain('A'..='Z').collect();
        check(&abc, 1);
        check(&abc.repeat(2), 104);
        check(&abc.repeat(3), 105);
    }

    #[test]
    fn longest_allowed() {
        check(&"z".repeat(2_000), 2_000);
        check(&"Z".repeat(1_999), 1_999);
        check(&"ab".repeat(1_000), 2_000);
        check(&format!("{}bA", "a".repeat(1_998)), 1_999);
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
        let signs = b"aAbBzZcdefghijklmnopqrstuvwxyCDEFGHIJKLMNOPQRSTUVWXY";
        let mut make = |n: usize, kinds: usize| -> String {
            (0..n).map(|_| signs[below(kinds)] as char).collect()
        };
        for round in 0..500 {
            let s = make(1 + round % 7, 1 + round % 6);
            assert_eq!(by_sorting(&s), expected(&s), "uzor: {s}");
            check(&s, expected(&s));
        }
        for round in 0..3_000 {
            let s = make(1 + round * 7 % 2_000, 1 + round % 52);
            check(&s, by_sorting(&s));
        }
    }
}
