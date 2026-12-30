//! LeetCode 394: Decode String.
//! https://leetcode.com/problems/decode-string/
//!
//! U zapisu `k[tekst]` ono u zagradi treba ponoviti k puta, a u zagradi sme
//! da bude i nova zagrada. Vrati raspakovan tekst. Zapis je ispravan, ima od
//! 1 do 30 znakova, brojevi su od 1 do 300, a cifre stoje samo ispred
//! zagrade. Izlaz nema više od 100.000 znakova.

pub mod innermost;
pub mod one_output;
pub mod recursion;
pub mod stack;

pub type Solver = fn(String) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("innermost", innermost::decode_string),
    ("recursion", recursion::decode_string),
    ("stack", stack::decode_string),
    ("one_output", one_output::decode_string),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, expected: &str) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(s.to_string()), expected, "{name}: {s}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check("3[a]2[bc]", "aaabcbc");
        check("3[a2[c]]", "accaccacc");
        check("2[abc]3[cd]ef", "abcabccdcdcdef");
    }

    #[test]
    fn small_and_tricky() {
        check("a", "a");
        check("leetcode", "leetcode");
        check("1[a]", "a");
        check("1[1[1[ab]]]c", "abc");
        // Slova posle zagrade, i u zagradi i van nje.
        check("2[a3[b]c]de", "abbbcabbbcde");
        // Početni primer sa stranice: broj od dve cifre u zagradi.
        let inner = format!("b{}c", "a".repeat(10));
        check("2[b10[a]c]de", &format!("{inner}{inner}de"));
        // Dve zagrade jedna do druge, u istoj spoljnoj.
        check("2[2[x]3[y]]", "xxyyyxxyyy");
        // Isti komad mora da ostane ceo i kad broj nije stepen dvojke.
        for k in 1..=300 {
            check(&format!("{k}[abc]"), &"abc".repeat(k));
            check(&format!("z{k}[ab]y"), &format!("z{}y", "ab".repeat(k)));
        }
    }

    #[test]
    fn largest_output() {
        let s = "100[100[abcdefghij]]";
        check(s, &"abcdefghij".repeat(10_000));
        // Zagrade koje ništa ne ponavljaju, oko velikog teksta.
        let s = "1[1[1[1[1[100[250[abcd]]]]]]]";
        assert!(s.len() <= 30);
        check(s, &"abcd".repeat(25_000));
        // Devet zagrada jedna u drugoj je najviše što sa slovima staje u 30.
        check("2[2[2[2[2[2[2[2[2[abc]]]]]]]]]", &"abc".repeat(512));
    }

    /// Preko granice zadatka: 100.000 zagrada jedna u drugoj. Rekurzija bi
    /// tražila mnogo stack-a, a zamena kvadratno vreme, pa su bez njih.
    #[test]
    fn far_deeper_than_allowed() {
        let s = format!("{}a{}", "1[".repeat(100_000), "]".repeat(100_000));
        assert_eq!(stack::decode_string(s.clone()), "a");
        assert_eq!(one_output::decode_string(s), "a");
    }

    #[test]
    fn random_texts() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        /// Zapis i njegov izlaz nastaju zajedno, pa provera ne zavisi ni od
        /// jednog čitanja.
        fn grow(depth: usize, below: &mut impl FnMut(usize) -> usize) -> (String, String) {
            let (mut s, mut out) = (String::new(), String::new());
            for _ in 0..1 + below(3) {
                if depth > 0 && below(2) == 0 {
                    let count = [1, 2, 3, 9, 10, 12, 101][below(7)];
                    let (inner, plain) = grow(depth - 1, below);
                    s += &format!("{count}[{inner}]");
                    out += &plain.repeat(count);
                } else {
                    let letter = char::from(b'a' + below(26) as u8);
                    s.push(letter);
                    out.push(letter);
                }
            }
            (s, out)
        }
        let mut checked = 0;
        while checked < 5_000 {
            let (s, out) = grow(4, &mut below);
            if out.len() <= 100_000 {
                check(&s, &out);
                checked += 1;
            }
        }
    }
}
