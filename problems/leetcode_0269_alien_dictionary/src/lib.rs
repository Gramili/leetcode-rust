//! LeetCode 269: Alien Dictionary.
//! https://leetcode.com/problems/alien-dictionary/
//!
//! Reči su uređene po azbuci u kojoj su poznata slova, ali ne i njihov red.
//! Vrati bilo koji red slova uz koji spisak jeste uređen, ili prazan tekst
//! ako takvog nema. Reči je od 1 do 100, svaka ima od 1 do 100 malih slova.

pub mod all_pairs;
pub mod finish_order;
pub mod kahn;

pub type Solver = fn(Vec<String>) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("all_pairs", all_pairs::alien_order),
    ("finish_order", finish_order::alien_order),
    ("kahn", kahn::alien_order),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::BTreeSet;

    fn letters(words: &[String]) -> Vec<char> {
        let set: BTreeSet<char> = words.iter().flat_map(|w| w.chars()).collect();
        set.into_iter().collect()
    }

    /// Ispravan je svaki red u kom je svako slovo tačno jednom, a reči su,
    /// prevedene u mesta svojih slova, uređene.
    fn is_order(words: &[String], order: &str) -> bool {
        let mut used: Vec<char> = order.chars().collect();
        used.sort_unstable();
        let place = |c| order.chars().position(|x| x == c);
        used == letters(words)
            && words.is_sorted_by_key(|w| w.chars().map(place).collect::<Vec<_>>())
    }

    fn check(words: &[&str], possible: bool) {
        let words: Vec<String> = words.iter().map(|w| w.to_string()).collect();
        check_owned(&words, possible);
    }

    fn check_owned(words: &[String], possible: bool) {
        for (name, solve) in SOLUTIONS {
            let got = solve(words.to_vec());
            if possible {
                assert!(is_order(words, &got), "{name}: {words:?}, {got}");
            } else {
                assert_eq!(got, "", "{name}: {words:?}");
            }
        }
    }

    /// Po definiciji: isproba svaki red slova. Radi samo za malo slova.
    fn reference(words: &[String]) -> bool {
        fn any(words: &[String], left: &mut Vec<char>, order: &mut String) -> bool {
            if left.is_empty() {
                return is_order(words, order);
            }
            (0..left.len()).any(|i| {
                let c = left.remove(i);
                order.push(c);
                let found = any(words, left, order);
                order.pop();
                left.insert(i, c);
                found
            })
        }
        any(words, &mut letters(words), &mut String::new())
    }

    #[test]
    fn leetcode_examples() {
        check(&["wrt", "wrf", "er", "ett", "rftt"], true);
        check(&["z", "x"], true);
        check(&["z", "x", "z"], false);
        for (name, solve) in SOLUTIONS {
            let words = ["wrt", "wrf", "er", "ett", "rftt"].map(String::from);
            assert_eq!(solve(words.to_vec()), "wertf", "{name}");
        }
    }

    /// Početni primer sa stranice: tri rešenja, tri različita odgovora.
    #[test]
    fn different_orders_are_all_right() {
        let words = ["ba", "be", "ad", "ed", "eef", "cd"];
        check(&words, true);
        let input = words.map(String::from).to_vec();
        let got = SOLUTIONS.map(|(_, solve)| solve(input.clone()));
        assert_eq!(got, ["badecf", "fdbaec", "bdfaec"]);
    }

    #[test]
    fn small_and_tricky() {
        // Reč iza koje dolazi njen početak: bez kruga, a ipak nemoguće.
        check(&["abc", "ab"], false);
        check(&["ab", "abc"], true);
        // Ista reč dvaput je dozvoljena.
        check(&["ab", "ab"], true);
        // Jedna reč: nijedno pravilo, a sva slova moraju u odgovor.
        check(&["zebra"], true);
        // Početak je povređen, ali se to vidi samo kroz treću reč.
        check(&["abc", "x", "ab"], false);
        // Isto pravilo iz dva para.
        check(&["ac", "ab", "zc", "zb"], true);
    }

    #[test]
    fn largest_inputs() {
        // 100 reči po 100 slova; razlikuju se tek na poslednja dva mesta.
        let word = |i: u8| format!("{}{}{}", "q".repeat(98), letter(i / 26), letter(i % 26));
        let letter_order = |i: u8| char::from(b'z' - i);
        fn letter(i: u8) -> char {
            char::from(b'z' - i)
        }
        let words: Vec<String> = (0..100).map(word).collect();
        check_owned(&words, true);
        let whole: String = (0..26).map(letter_order).collect();
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(words.clone()), whole, "{name}");
        }
        let mut broken = words;
        broken.swap(3, 4);
        check_owned(&broken, false);
    }

    #[test]
    fn random_against_reference() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        let (mut yes, rounds) = (0, 4_000);
        for round in 0..rounds {
            let alphabet = 1 + below(5);
            let mut words: Vec<String> = (0..1 + below(6))
                .map(|_| {
                    let len = 1 + below(4);
                    let letter = |_| char::from(b'a' + below(alphabet) as u8);
                    (0..len).map(letter).collect()
                })
                .collect();
            if round % 2 == 0 {
                // Uređeno po obrnutoj azbuci, da odgovor češće postoji.
                words.sort_by_key(|w| w.bytes().map(|b| b'z' - b).collect::<Vec<_>>());
            }
            let expected = reference(&words);
            yes += usize::from(expected);
            check_owned(&words, expected);
        }
        // Oba odgovora moraju da budu česta, inače provera ne vredi.
        assert!((rounds / 2..rounds * 4 / 5).contains(&yes), "{yes}");
    }
}
