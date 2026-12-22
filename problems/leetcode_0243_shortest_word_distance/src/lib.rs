//! LeetCode 243: Shortest Word Distance.
//! https://leetcode.com/problems/shortest-word-distance/
//!
//! Dat je spisak reči i dve različite reči iz njega. Vrati najmanje
//! rastojanje između nekog mesta prve i nekog mesta druge. Spisak ima od 2
//! do 3 · 10^4 reči, a svaka od 1 do 10 malih slova.

pub mod brute_force;
pub mod one_pass;
pub mod two_lists;

pub type Solution = fn(Vec<String>, String, String) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("brute_force", brute_force::shortest_distance),
    ("two_lists", two_lists::shortest_distance),
    ("one_pass", one_pass::shortest_distance),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn list(text: &str) -> Vec<String> {
        text.split_whitespace().map(String::from).collect()
    }

    fn check(words: &[String], a: &str, b: &str, expected: i32) {
        for (name, solve) in SOLUTIONS {
            // odgovor ne zavisi od toga koja je reč navedena prva
            for (x, y) in [(a, b), (b, a)] {
                let got = solve(words.to_vec(), x.into(), y.into());
                assert_eq!(got, expected, "{name}: {x}, {y}");
            }
        }
    }

    /// Uzor: od svake razdaljine redom, od 1 naviše, da li je dostiže neki par.
    fn reference(words: &[String], a: &str, b: &str) -> i32 {
        let hits = |d: usize| {
            words.iter().zip(&words[d..]).any(|(x, y)| {
                let pair = (x.as_str(), y.as_str());
                pair == (a, b) || pair == (b, a)
            })
        };
        (1..words.len()).find(|&d| hits(d)).unwrap() as i32
    }

    #[test]
    fn leetcode_examples() {
        let words = list("practice makes perfect coding makes");
        check(&words, "coding", "practice", 3);
        check(&words, "makes", "coding", 1);
    }

    #[test]
    fn borders() {
        check(&list("a b"), "a", "b", 1);
        check(&list("a x x x b"), "a", "b", 4);
        // prvo nađeno mesto jedne reči nije najbolje
        check(&list("a x x b a"), "a", "b", 1);
        // najbliži par nije ni prvi ni poslednji
        check(&list("a x x x b x a x x b"), "a", "b", 2);
        // jedna reč je početak druge
        check(&list("ab x a x x ab"), "a", "ab", 2);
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
            let n = 2 + below(14);
            let kinds = 2 + below(6);
            let mut words: Vec<String> = (0..n).map(|_| format!("w{}", below(kinds))).collect();
            // obe reči sigurno postoje
            let at = below(n);
            words[at] = "w0".into();
            words[(at + 1 + below(n - 1)) % n] = "w1".into();
            let expected = reference(&words, "w0", "w1");
            check(&words, "w0", "w1", expected);
        }
    }

    /// Najduži spisak, i najteži raspored za grubu silu: pola-pola.
    #[test]
    fn longest() {
        let mut words = vec!["prva".to_string(); 15_000];
        words.extend(vec!["druga".to_string(); 15_000]);
        for (name, solve) in SOLUTIONS {
            if name != "brute_force" {
                assert_eq!(solve(words.clone(), "druga".into(), "prva".into()), 1);
            }
        }
        // samo na krajevima
        let mut words = vec!["ostalo".to_string(); 30_000];
        words[0] = "prva".into();
        words[29_999] = "druga".into();
        check(&words, "prva", "druga", 29_999);
    }
}
