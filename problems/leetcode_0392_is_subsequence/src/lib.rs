//! LeetCode 392: Is Subsequence.
//! https://leetcode.com/problems/is-subsequence/
//!
//! Da li se s dobija brisanjem slova iz t, bez menjanja redosleda. Dužina s
//! je od 0 do 100, a t od 0 do 10^4; slova su mala engleska. Dodatno
//! pitanje: šta ako tekstova s ima preko milijardu, a t je uvek isti.

pub mod next_table;
pub mod positions;
pub mod two_pointers;

pub type Solution = fn(String, String) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("two_pointers", two_pointers::is_subsequence),
    ("next_table", next_table::is_subsequence),
    ("positions", positions::is_subsequence),
];

/// Isti postupci, razdvojeni na pripremu i pitanje, za mnogo s nad istim t.
/// LeetCode potpis to ne dozvoljava, pa ih koristi samo `examples/bench.rs`.
pub mod many {
    pub fn two_pointers(t: &[u8], s: &[u8]) -> bool {
        let mut rest = t;
        for letter in s {
            let Some(skipped) = rest.iter().position(|x| x == letter) else {
                return false;
            };
            rest = &rest[skipped + 1..];
        }
        true
    }

    pub struct NextTable(Vec<[u32; 26]>);

    impl NextTable {
        pub fn new(t: &[u8]) -> Self {
            let n = t.len();
            let mut next = vec![[n as u32; 26]; n + 1];
            for i in (0..n).rev() {
                next[i] = next[i + 1];
                next[i][usize::from(t[i] - b'a')] = i as u32;
            }
            Self(next)
        }

        pub fn contains(&self, s: &[u8]) -> bool {
            let none = self.0.len() - 1;
            let mut from = 0;
            for letter in s {
                let place = self.0[from][usize::from(letter - b'a')] as usize;
                if place == none {
                    return false;
                }
                from = place + 1;
            }
            true
        }
    }

    pub struct Positions([Vec<u32>; 26]);

    impl Positions {
        pub fn new(t: &[u8]) -> Self {
            let mut places = [const { Vec::new() }; 26];
            for (i, letter) in t.iter().enumerate() {
                places[usize::from(letter - b'a')].push(i as u32);
            }
            Self(places)
        }

        pub fn contains(&self, s: &[u8]) -> bool {
            let mut from = 0;
            for letter in s {
                let list = &self.0[usize::from(letter - b'a')];
                let skipped = list.partition_point(|&place| place < from);
                let Some(place) = list.get(skipped) else {
                    return false;
                };
                from = place + 1;
            }
            true
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, t: &str, expected: bool) {
        for (name, solve) in SOLUTIONS {
            let got = solve(s.to_string(), t.to_string());
            assert_eq!(got, expected, "{name}: s = {s:?}, t = {t:?}");
        }
        let (s, t) = (s.as_bytes(), t.as_bytes());
        assert_eq!(many::two_pointers(t, s), expected);
        assert_eq!(many::NextTable::new(t).contains(s), expected);
        assert_eq!(many::Positions::new(t).contains(s), expected);
    }

    /// Uzor bez pohlepnog izbora: svaki izbor mesta, dakle svako brisanje.
    fn by_deleting(s: &[u8], t: &[u8]) -> bool {
        (0..1_u32 << t.len()).any(|kept| {
            let kept = (0..t.len()).filter(|i| kept >> i & 1 == 1);
            kept.map(|i| t[i]).eq(s.iter().copied())
        })
    }

    /// Uzor za duže tekstove: tabela „početak s u početku t“, bez pohlepe.
    fn by_table(s: &[u8], t: &[u8]) -> bool {
        let mut row = vec![false; s.len() + 1];
        row[0] = true;
        for letter in t {
            for j in (0..s.len()).rev() {
                row[j + 1] |= row[j] && s[j] == *letter;
            }
        }
        row[s.len()]
    }

    #[test]
    fn leetcode_examples() {
        check("abc", "ahbgdc", true);
        check("axc", "ahbgdc", false);
    }

    #[test]
    fn borders() {
        check("", "", true);
        check("", "abc", true);
        check("a", "", false);
        check("a", "a", true);
        check("abc", "abc", true);
        check("abcd", "abc", false);
        // slova su tu, ali pogrešnim redom
        check("cba", "abc", false);
        // isto slovo se ne sme upotrebiti dvaput
        check("aa", "a", false);
        check("aa", "aba", true);
        check("z", "aaaz", true);
        // poslednje slovo nedostaje
        check("abca", "abcbc", false);
    }

    fn generator() -> impl FnMut(usize) -> usize {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        }
    }

    #[test]
    fn random() {
        let mut below = generator();
        let (mut yes, mut no) = (0, 0);
        for _ in 0..5_000 {
            let abc = 1 + below(4);
            let mut word = |longest: usize| -> String {
                let n = below(longest + 1);
                (0..n)
                    .map(|_| char::from(b'a' + below(abc) as u8))
                    .collect()
            };
            let (s, t) = (word(6), word(10));
            let expected = by_deleting(s.as_bytes(), t.as_bytes());
            assert_eq!(by_table(s.as_bytes(), t.as_bytes()), expected);
            check(&s, &t, expected);
            if expected { yes += 1 } else { no += 1 }
        }
        assert!(yes > 1_000 && no > 1_000);
    }

    /// Najveća ograničenja: 100 slova u tekstu od 10.000.
    #[test]
    fn largest() {
        let mut below = generator();
        let (mut yes, mut no) = (0, 0);
        for round in 0..60 {
            // što je azbuka veća, to 100 slova traži duži tekst
            let abc = if round % 2 == 0 { 26 } else { 3 };
            let n = if round % 3 == 0 { 2_600 } else { 10_000 };
            let mut word = |n: usize| -> String {
                (0..n)
                    .map(|_| char::from(b'a' + below(abc) as u8))
                    .collect()
            };
            let (s, t) = (word(100), word(n));
            let expected = by_table(s.as_bytes(), t.as_bytes());
            check(&s, &t, expected);
            if expected { yes += 1 } else { no += 1 }
        }
        assert!(yes > 5 && no > 5);
        check(&"a".repeat(100), &"a".repeat(99), false);
        check(&"a".repeat(100), &"a".repeat(10_000), true);
        let late = "b".repeat(9_999) + "a";
        check("a", &late, true);
        check("ab", &late, false);
    }
}
