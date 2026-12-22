//! LeetCode 245: Shortest Word Distance III.
//! https://leetcode.com/problems/shortest-word-distance-iii/
//!
//! Kao zadatak 243, ali dve zadate reči smeju da budu iste. Tada se traži
//! rastojanje između dve različite pojave te reči. Spisak ima do 10^5 reči,
//! svaka od 1 do 10 malih slova, i traženi par sigurno postoji.

pub mod brute_force;
pub mod last_hit;
pub mod two_cases;

pub type Solution = fn(Vec<String>, String, String) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("brute_force", brute_force::shortest_word_distance),
    ("two_cases", two_cases::shortest_word_distance),
    ("last_hit", last_hit::shortest_word_distance),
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
        check(&words, "makes", "coding", 1);
        check(&words, "makes", "makes", 3);
    }

    #[test]
    fn borders() {
        check(&list("a b"), "a", "b", 1);
        check(&list("a a"), "a", "a", 1);
        check(&list("a x x a"), "a", "a", 3);
        // iste reči su bliže jedna drugoj, ali se traže različite
        check(&list("a a x x b"), "a", "b", 3);
        check(&list("a a x x b"), "a", "a", 1);
        // tri pojave: najbliži par je poslednji
        check(&list("a x x x a x a"), "a", "a", 2);
        // druga reč stoji između dve pojave prve i ne sme da smeta
        check(&list("a b x a"), "a", "a", 3);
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
        for round in 0..20_000 {
            let n = 2 + below(14);
            let kinds = 2 + below(6);
            let second = if round % 2 == 0 { "w0" } else { "w1" };
            let mut words: Vec<String> = (0..n).map(|_| format!("w{}", below(kinds))).collect();
            // traženi par sigurno postoji, i kad su reči iste
            let at = below(n);
            words[at] = "w0".into();
            words[(at + 1 + below(n - 1)) % n] = second.into();
            let expected = reference(&words, "w0", second);
            check(&words, "w0", second, expected);
        }
    }

    /// Najduži spisak; gruba sila bi za prva dva uzela predugo.
    #[test]
    fn longest() {
        let mut words = vec!["prva".to_string(); 50_000];
        words.extend(vec!["druga".to_string(); 50_000]);
        for (name, solve) in SOLUTIONS {
            if name != "brute_force" {
                for second in ["prva", "druga"] {
                    assert_eq!(solve(words.clone(), "prva".into(), second.into()), 1);
                }
            }
        }
        let mut words = vec!["ostalo".to_string(); 100_000];
        words[0] = "prva".into();
        words[99_999] = "prva".into();
        check(&words, "prva", "prva", 99_999);
    }
}
