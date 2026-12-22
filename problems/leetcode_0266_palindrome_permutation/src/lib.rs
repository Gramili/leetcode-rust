//! LeetCode 266: Palindrome Permutation.
//! https://leetcode.com/problems/palindrome-permutation/
//!
//! Da li se od svih slova reči može složiti palindrom. Reč ima od 1 do
//! 5000 malih engleskih slova.

pub mod letter_counts;
pub mod parity_mask;
pub mod sorting;
pub mod unpaired_set;

pub type Solution = fn(String) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("sorting", sorting::can_permute_palindrome),
    ("unpaired_set", unpaired_set::can_permute_palindrome),
    ("letter_counts", letter_counts::can_permute_palindrome),
    ("parity_mask", parity_mask::can_permute_palindrome),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(s.to_string()), expected, "{name}: {s:?}");
        }
    }

    /// Uzor od reči do reči: postoji li redosled koji je palindrom.
    fn some_order_is_palindrome(letters: &mut [u8], from: usize) -> bool {
        if from == letters.len() {
            return letters.iter().eq(letters.iter().rev());
        }
        (from..letters.len()).any(|i| {
            letters.swap(from, i);
            let found = some_order_is_palindrome(letters, from + 1);
            letters.swap(from, i);
            found
        })
    }

    #[test]
    fn leetcode_examples() {
        check("code", false);
        check("aab", true);
        check("carerac", true);
    }

    #[test]
    fn borders() {
        check("a", true);
        check("z", true);
        check("ab", false);
        check("zz", true);
        // neparno ne znači jednom
        check("aaabb", true);
        check("aaabbb", false);
        // tri slova bez para
        check("abc", false);
        // prvo i poslednje slovo azbuke
        check("azaz", true);
        check("abcdefghijklmnopqrstuvwxyz", false);
        check("abcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxy", true);
    }

    /// Sve reči do sedam slova nad azbukom od tri slova.
    #[test]
    fn all_short_words() {
        for n in 1..=7_u32 {
            for code in 0..3_u32.pow(n) {
                let mut word: Vec<u8> = (0..n)
                    .map(|i| b'a' + (code / 3_u32.pow(i) % 3) as u8)
                    .collect();
                let expected = some_order_is_palindrome(&mut word, 0);
                check(std::str::from_utf8(&word).unwrap(), expected);
            }
        }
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
            let (n, abc) = (1 + below(60), 1 + below(26));
            let word: String = (0..n)
                .map(|_| char::from(b'a' + below(abc) as u8))
                .collect();
            let odd = ('a'..='z').filter(|c| word.matches(*c).count() % 2 == 1);
            check(&word, odd.count() <= 1);
        }
    }

    /// Najduža reč, sa slovima u parovima, pa sa dva pokvarena.
    #[test]
    fn longest() {
        let mut word: Vec<u8> = (0..5_000).map(|i| b'a' + (i / 2 % 26) as u8).collect();
        check(std::str::from_utf8(&word).unwrap(), true);
        word[0] = b'q';
        check(std::str::from_utf8(&word).unwrap(), false);
        check(&"a".repeat(4_999), true);
    }

    /// Skup broji cele znakove, pa radi i van engleske azbuke.
    #[test]
    fn unicode_only_with_set() {
        assert!(unpaired_set::can_permute_palindrome("ččš".into()));
        assert!(!unpaired_set::can_permute_palindrome("čš".into()));
        // bajtovi su C4 8D C5 A1: četiri neparna, a kod „čč“ nijedan
        assert!(sorting::can_permute_palindrome("čč".into()));
        assert!(!sorting::can_permute_palindrome("č".into()));
        assert!(unpaired_set::can_permute_palindrome("č".into()));
    }
}
