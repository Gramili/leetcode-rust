//! LeetCode 125: Valid Palindrome.
//! https://leetcode.com/problems/valid-palindrome/
//!
//! Da li je tekst palindrom kad se zadrže samo slova i cifre, a velika
//! slova se pretvore u mala? Tekst ima od 1 do 200.000 znakova, svi su
//! ASCII znakovi koji se mogu ispisati.

pub mod both_ends;
pub mod cleaned_copy;
pub mod compact_in_place;
pub mod two_pointers;

pub type Solver = fn(String) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("cleaned_copy", cleaned_copy::is_palindrome),
    ("both_ends", both_ends::is_palindrome),
    ("two_pointers", two_pointers::is_palindrome),
    ("compact_in_place", compact_in_place::is_palindrome),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(s.to_string()), expected, "{name}: {s:?}");
        }
    }

    /// Provera bez koda iz rešenja: očisti preko char, pa obrni.
    fn slow(s: &str) -> bool {
        let clean: Vec<char> = s
            .chars()
            .filter(|c| c.is_ascii_alphanumeric())
            .flat_map(char::to_lowercase)
            .collect();
        clean.iter().rev().copied().collect::<Vec<_>>() == clean
    }

    #[test]
    fn leetcode_examples() {
        check("A man, a plan, a canal: Panama", true);
        check("race a car", false);
        check(" ", true);
    }

    #[test]
    fn nothing_to_compare() {
        check("", true);
        check(".,", true);
        check("!!!a!!!", true);
        check("a", true);
        check("Z", true);
    }

    /// Cifre se ne pretvaraju u mala slova, a 0 i P nisu isto.
    #[test]
    fn digits_count() {
        check("0P", false);
        check("1a1", true);
        check("12 3 21", true);
        check("12 3 2 2", false);
    }

    /// Veličina slova nije važna, ali znakovi oko slova jesu nevažni.
    #[test]
    fn case_and_punctuation() {
        check("Aa", true);
        check("aB", false);
        check("No 'x' in Nixon", true);
        check("Was it a car or a cat I saw?", true);
        check("ab_a", true);
        check("a.b,", false);
        // `@` je odmah ispred `A`, a `[` odmah iza `Z`: nisu slova.
        check("@a[", true);
        check("`a{", true);
    }

    #[test]
    fn largest_allowed() {
        let half: String = (0..100_000)
            .map(|i| (b'a' + (i % 26) as u8) as char)
            .collect();
        let whole = format!("{half}{}", half.chars().rev().collect::<String>());
        check(&whole, true);
        let mut broken = whole.clone().into_bytes();
        broken[100_000] = b'#';
        broken[100_001] = b'q';
        check(&String::from_utf8(broken).unwrap(), false);
        check(&" ,".repeat(100_000), true);
        check(&"Ab".repeat(100_000), false);
    }

    #[test]
    fn random_texts() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        // Mala azbuka, pa palindromi nastaju i slučajno.
        let alphabet = b"aAbB1 ,.:!";
        for round in 0..20_000 {
            let n = next(14);
            let mut s: Vec<u8> = (0..n).map(|_| alphabet[next(alphabet.len())]).collect();
            if round % 2 == 0 {
                // Ogledalo prve polovine, uz nasumičnu veličinu slova.
                for i in 0..n / 2 {
                    let b = s[i];
                    s[n - 1 - i] = if next(2) == 0 {
                        b.to_ascii_uppercase()
                    } else {
                        b
                    };
                }
            }
            let s = String::from_utf8(s).unwrap();
            check(&s, slow(&s));
        }
        // Svi ASCII znakovi koji se ispisuju, pojedinačno i u paru.
        for a in 32u8..127 {
            for b in 32u8..127 {
                let s = String::from_utf8(vec![a, b'x', b]).unwrap();
                check(&s, slow(&s));
            }
        }
    }
}
