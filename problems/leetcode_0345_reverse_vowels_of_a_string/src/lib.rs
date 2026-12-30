//! LeetCode 345: Reverse Vowels of a String.
//! https://leetcode.com/problems/reverse-vowels-of-a-string/
//!
//! Samoglasnici (a, e, i, o, u, mali i veliki) menjaju redosled, a svi
//! ostali znakovi ostaju na svom mestu. Tekst ima od 1 do 3 * 10^5
//! znakova, i svi su ASCII znakovi koji se mogu ispisati.

pub mod masks;
pub mod two_pointers;
pub mod vowel_list;

pub type Solution = fn(String) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("vowel_list", vowel_list::reverse_vowels),
    ("two_pointers", two_pointers::reverse_vowels),
    ("masks", masks::reverse_vowels),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, expected: &str) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(s.to_string()), expected, "{name}: {s:?}");
        }
    }

    /// Uzor bez tabele i bez bajtova: k-ti samoglasnik sleva dobija
    /// vrednost k-tog zdesna.
    fn slow(s: &str) -> String {
        let vowel = |c: &char| "aeiou".contains(c.to_ascii_lowercase());
        let mut back = s.chars().rev().filter(vowel);
        s.chars()
            .map(|c| if vowel(&c) { back.next().unwrap() } else { c })
            .collect()
    }

    #[test]
    fn leetcode_examples() {
        check("IceCreAm", "AceCreIm");
        check("leetcode", "leotcede");
    }

    #[test]
    fn borders() {
        check("", "");
        check("a", "a");
        check("x", "x");
        check("ae", "ea");
        check("rhythm", "rhythm");
        check("aeiou", "uoiea");
        check("Ab", "Ab");
        check("bA", "bA");
        check("aXE", "EXa");
        // y nije samoglasnik, a znakovi oko slova pogotovo
        check("y@a`[e{Y", "y@e`[a{Y");
    }

    /// Svaki ASCII znak između dva samoglasnika koji treba da se zamene.
    #[test]
    fn every_character() {
        for byte in 32_u8..127 {
            let s = format!("a{}o", char::from(byte));
            check(&s, &slow(&s));
        }
    }

    /// Dužine oko 64, 128 i 192: granice blokova kod maski.
    #[test]
    fn block_borders() {
        for n in [1, 63, 64, 65, 127, 128, 129, 191, 192, 193] {
            for left in [0, 1, 62, 63, 64, 65, 127, 128] {
                for right in [0, 1, 62, 63, 64, 65, 127, 128] {
                    if left + right + 1 >= n {
                        continue;
                    }
                    let mut s = vec![b'.'; n];
                    s[left] = b'a';
                    s[n - 1 - right] = b'E';
                    let s = String::from_utf8(s).unwrap();
                    check(&s, &slow(&s));
                }
            }
            check(&"u".repeat(n), &"u".repeat(n));
            check(&"-".repeat(n), &"-".repeat(n));
        }
    }

    #[test]
    fn random() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        };
        // Od skoro samih samoglasnika do veoma retkih.
        let alphabets = ["aeiouAEIOUb", "aeXyoU.", "bcdfghjklmnpqrstvwxyz AO"];
        for round in 0..20_000 {
            let n = below(if round % 10 == 0 { 400 } else { 12 });
            let from = alphabets[round % 3].as_bytes();
            let s: String = (0..n)
                .map(|_| char::from(from[below(from.len())]))
                .collect();
            check(&s, &slow(&s));
        }
    }

    #[test]
    fn longest() {
        let mixed: String = (0..300_000_usize)
            .map(|i| char::from(32 + (i * i % 95) as u8))
            .collect();
        check(&mixed, &slow(&mixed));
        check(&"aB".repeat(150_000), &"aB".repeat(150_000));
        let ends = format!("a{}O", "z".repeat(299_998));
        check(&ends, &slow(&ends));
    }
}
