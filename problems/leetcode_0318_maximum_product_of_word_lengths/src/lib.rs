//! LeetCode 318: Maximum Product of Word Lengths.
//! https://leetcode.com/problems/maximum-product-of-word-lengths/
//!
//! Nađi najveći proizvod dužina dve reči koje nemaju nijedno zajedničko
//! slovo, ili 0 ako takvih nema. Reči ima od 2 do 1000, svaka ima od 1 do
//! 1000 malih engleskih slova.

pub mod all_pairs;
pub mod letter_pairs;
pub mod longest_first;

pub type Solution = fn(Vec<String>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("letter_pairs", letter_pairs::max_product),
    ("all_pairs", all_pairs::max_product),
    ("longest_first", longest_first::max_product),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;

    fn check(words: &[String], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(words.to_vec()), expected, "{name}: {words:?}");
        }
    }

    fn check_text(words: &str, expected: i32) {
        let words: Vec<String> = words.split(' ').map(String::from).collect();
        check(&words, expected);
    }

    /// Uzor bez bitova: pravi skupovi slova.
    fn expected(words: &[String]) -> i32 {
        let sets: Vec<HashSet<char>> = words.iter().map(|w| w.chars().collect()).collect();
        let mut best = 0;
        for i in 0..words.len() {
            for j in 0..i {
                if sets[i].is_disjoint(&sets[j]) {
                    best = best.max(words[i].len() * words[j].len());
                }
            }
        }
        best as i32
    }

    #[test]
    fn leetcode_examples() {
        check_text("abcw baz foo bar xtfn abcdef", 16);
        check_text("a ab abc d cd bcd abcd", 4);
        check_text("a aa aaa aaaa", 0);
    }

    #[test]
    fn borders() {
        check_text("a b", 1);
        check_text("a a", 0);
        check_text("az za", 0);
        // prvo i poslednje slovo azbuke
        check_text("aaa zzzz", 12);
        // najduža reč nema para, a najbolji par je iza nje
        check_text("abcdefgh abc de fgh", 9);
        // iste dužine i isti skupovi
        check_text("ab ab cd cd", 4);
        // prvi nađeni par nije najbolji: 6 · 1, pa 5 · 4
        check_text("aaabbb bbbbb aaaa c", 20);
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..20_000 {
            let (n, top, letters) = (2 + below(9), 1 + below(9), 2 + below(25));
            let words: Vec<String> = (0..n)
                .map(|_| {
                    (0..1 + below(top))
                        .map(|_| char::from(b'a' + below(letters) as u8))
                        .collect()
                })
                .collect();
            check(&words, expected(&words));
        }
    }

    /// Više od jednog bloka od 16 skupova, a parova koji vrede je malo, pa
    /// se pogodak nađe i u kasnijim blokovima i na njihovim ivicama.
    #[test]
    fn many_words() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for round in 0..1_500 {
            let (n, letters) = (2 + below(80), 3 + below(12));
            let words: Vec<String> = (0..n)
                .map(|_| {
                    let mut word: String = (0..1 + below(12))
                        .map(|_| char::from(b'b' + below(letters) as u8))
                        .collect();
                    // u svakom drugom krugu skoro sve reči dele slovo a
                    if round % 2 == 0 && below(20) > 0 {
                        word.push('a');
                    }
                    word
                })
                .collect();
            check(&words, expected(&words));
        }
        // jedini par: prva i poslednja od k reči, za svako mesto u bloku
        for k in 2..70 {
            let mut words = vec!["abc".to_string(); k];
            words[0] = "aaaa".into();
            words[k - 1] = "bb".into();
            check(&words, 8);
        }
    }

    /// Hiljadu reči po hiljadu slova; par postoji samo među poslednje dve.
    #[test]
    fn longest() {
        let mut words = vec!["ab".repeat(500); 998];
        words.push("a".repeat(1_000));
        words.push("b".repeat(1_000));
        check(&words, 1_000_000);

        // nijedan par: sve reči imaju slovo a na početku
        check(&vec!["a".repeat(1_000); 1_000], 0);
    }
}
