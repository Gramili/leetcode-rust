//! LeetCode 316: Remove Duplicate Letters.
//! https://leetcode.com/problems/remove-duplicate-letters/
//!
//! Iz teksta izbaci ponovljena slova tako da svako ostane tačno jednom, a
//! da ostatak, bez promene redosleda, bude leksikografski najmanji mogući.
//! Tekst ima od 1 do 10^4 malih engleskih slova.

pub mod letter_by_letter;
pub mod one_of_each;
pub mod stack;

pub type Solution = fn(String) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("one_of_each", one_of_each::remove_duplicate_letters),
    (
        "letter_by_letter",
        letter_by_letter::remove_duplicate_letters,
    ),
    ("stack", stack::remove_duplicate_letters),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, expected: &str) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(s.to_string()), expected, "{name}: {s}");
        }
    }

    /// Bez eksponencijalnog rešenja, za duge ulaze.
    fn check_long(s: &str, expected: &str) {
        for (name, solve) in &SOLUTIONS[1..] {
            assert_eq!(solve(s.to_string()), expected, "{name}, n = {}", s.len());
        }
    }

    /// Uzor koji ne deli ništa sa rešenjima: svi podnizovi preko maske mesta.
    fn expected(s: &str) -> String {
        let s = s.as_bytes();
        let mut letters = s.to_vec();
        letters.sort_unstable();
        letters.dedup();
        (1_u32..1 << s.len())
            .filter(|mask| mask.count_ones() as usize == letters.len())
            .map(|mask| {
                (0..s.len())
                    .filter(|i| mask >> i & 1 == 1)
                    .map(|i| s[i])
                    .collect::<Vec<u8>>()
            })
            .filter(|pick| {
                let mut sorted = pick.clone();
                sorted.sort_unstable();
                sorted == letters
            })
            .min()
            .map(|pick| String::from_utf8(pick).unwrap())
            .unwrap()
    }

    fn random_source(mut state: u64) -> impl FnMut(u64) -> u64 {
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        }
    }

    #[test]
    fn leetcode_examples() {
        check("bcabc", "abc");
        check("cbacdcbc", "acdb");
    }

    #[test]
    fn borders() {
        check("z", "z");
        check("aaaa", "a");
        check("ab", "ab");
        check("ba", "ba");
        check("bab", "ab");
        check("aba", "ab");
        check("abcdefghijklmnopqrstuvwxyz", "abcdefghijklmnopqrstuvwxyz");
        check("zyxwvutsrqponmlkjihgfedcba", "zyxwvutsrqponmlkjihgfedcba");
        // d i c stoje samo jednom, pa ih manje slovo ne sme skinuti
        check("dcab", "dcab");
        // preskočeno slovo ne pomera ono koje je već na steku
        check("abacb", "abc");
        check("bbcaac", "bac");
    }

    #[test]
    fn random() {
        let mut below = random_source(0x9E37_79B9_7F4A_7C15);
        for _ in 0..6_000 {
            let (n, letters) = (1 + below(11), 1 + below(6));
            let s: String = (0..n)
                .map(|_| char::from(b'a' + below(letters) as u8))
                .collect();
            check(&s, &expected(&s));
        }
    }

    /// Duži tekst, gde uzor više ne stiže: dva brza rešenja među sobom.
    #[test]
    fn random_long() {
        let mut below = random_source(0x2545_F491_4F6C_DD1D);
        for _ in 0..3_000 {
            let (n, letters) = (1 + below(300), 1 + below(26));
            // na početku se bira iz cele azbuke, dalje iz sve užeg dela
            let s: String = (0..n)
                .map(|i| {
                    let top = 1 + letters * (n - i) / n;
                    char::from(b'a' + (25 - below(top.min(26))) as u8)
                })
                .collect();
            check_long(&s, &letter_by_letter::remove_duplicate_letters(s.clone()));
        }
    }

    #[test]
    fn longest() {
        let up: String = ('a'..='z').collect();
        let down: String = ('a'..='z').rev().collect();
        check_long(&"a".repeat(10_000), "a");
        // poslednji krug unazad ima 26 slova, a pre njega sve može da se bira
        let s = down.repeat(385)[..10_000].to_string();
        assert_eq!(s.len(), 10_000);
        check_long(&s, &letter_by_letter::remove_duplicate_letters(s.clone()));
        check_long(&up.repeat(384), &up);
        // a je tek na kraju, pa sve ostalo mora ispred njega
        let s = format!("{}a", up[1..].repeat(399));
        check_long(&s, &format!("{}a", &up[1..]));
    }
}
