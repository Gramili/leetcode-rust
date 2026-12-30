//! LeetCode 387: First Unique Character in a String.
//! https://leetcode.com/problems/first-unique-character-in-a-string/
//!
//! Najmanji indeks slova koje se u tekstu javlja tačno jednom, ili -1.
//! Tekst ima od 1 do 10^5 malih engleskih slova.

pub mod both_ends;
pub mod brute_force;
pub mod first_place;
pub mod two_passes;

pub type Solution = fn(String) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("brute_force", brute_force::first_uniq_char),
    ("both_ends", both_ends::first_uniq_char),
    ("two_passes", two_passes::first_uniq_char),
    ("first_place", first_place::first_uniq_char),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(s.to_string()), expected, "{name}: {s}");
        }
    }

    /// Uzor: za svako mesto ceo tekst prebrojan do kraja.
    fn expected(s: &str) -> i32 {
        s.chars()
            .position(|c| s.matches(c).count() == 1)
            .map_or(-1, |i| i as i32)
    }

    #[test]
    fn leetcode_examples() {
        check("leetcode", 0);
        check("loveleetcode", 2);
        check("aabb", -1);
    }

    #[test]
    fn borders() {
        check("a", 0);
        check("zz", -1);
        check("az", 0);
        check("aaz", 2);
        check("zaa", 0);
        // tri pojavljivanja: slovo ne sme da „oživi“ na trećem
        check("aaa", -1);
        check("aaab", 3);
        // jedinstveno slovo ranije u azbuci stoji kasnije u tekstu
        check("ccba", 2);
        check("abcdefghijklmnopqrstuvwxyz", 0);
        check("abcdefghijklmnopqrstuvwxyza", 1);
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
        let mut none = 0;
        for _ in 0..40_000 {
            let (n, letters) = (1 + below(30), 1 + below(26));
            let s: String = (0..n)
                .map(|_| char::from(b'a' + below(letters) as u8))
                .collect();
            let answer = expected(&s);
            none += usize::from(answer < 0);
            check(&s, answer);
        }
        assert!((5_000..35_000).contains(&none), "{none}");
    }

    #[test]
    fn longest() {
        let n = 100_000;
        let mixed =
            |n: usize| -> String { (0..n).map(|i| char::from(b'a' + (i % 25) as u8)).collect() };
        check(&mixed(n), -1);
        check(&format!("{}z", mixed(n - 1)), n as i32 - 1);
        check(&format!("z{}", mixed(n - 1)), 0);
        check(&"a".repeat(n), -1);
        // gruba sila na dva bloka radi kvadratno, pa je izostavljena
        let blocks = format!("{}{}", "a".repeat(n / 2), "b".repeat(n / 2));
        for (name, solve) in &SOLUTIONS[1..] {
            assert_eq!(solve(blocks.clone()), -1, "{name}");
        }
        check(&format!("{}{}", "a".repeat(5_000), "b".repeat(5_000)), -1);
    }
}
