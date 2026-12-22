//! LeetCode 115: Distinct Subsequences.
//! https://leetcode.com/problems/distinct-subsequences/
//!
//! Na koliko načina se iz prve reči mogu obrisati slova tako da ostane druga?

pub mod brute_force;
pub mod letter_places;
pub mod memo;
pub mod one_row;

pub type Solver = fn(String, String) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("brute_force", brute_force::num_distinct),
    ("memo", memo::num_distinct),
    ("one_row", one_row::num_distinct),
    ("letter_places", letter_places::num_distinct),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check_with(solutions: &[(&str, Solver)], s: &str, t: &str, expected: i32) {
        for (name, solve) in solutions {
            let found = solve(s.to_string(), t.to_string());
            assert_eq!(found, expected, "{name}: {s} {t}");
        }
    }

    fn check(s: &str, t: &str, expected: i32) {
        check_with(&SOLUTIONS, s, t, expected);
    }

    #[test]
    fn leetcode_examples() {
        check("rabbbit", "rabbit", 3);
        check("babgbag", "bag", 5);
    }

    #[test]
    fn edges() {
        check("a", "a", 1);
        check("a", "b", 0);
        check("ab", "abc", 0);
        check("abc", "abc", 1);
        check("abc", "cba", 0);
        // Zadatak prazne reči ne daje, ali odgovor postoji.
        check("abc", "", 1);
        check("", "a", 0);
        check("", "", 1);
    }

    /// Dva ista slova zaredom: pogrešan smer popunjavanja bi dao više.
    #[test]
    fn same_letter_twice() {
        check("a", "aa", 0);
        check("aaa", "aa", 3);
        check("abbxbb", "abb", 6);
    }

    /// Velika i mala slova su različita.
    #[test]
    fn letter_case() {
        check("aAaA", "aA", 3);
        check("zZ", "Z", 1);
    }

    /// Međurezultat prelazi 32, 64 i 128 bita, a odgovor je mali.
    #[test]
    fn huge_steps_small_answer() {
        let fast = &SOLUTIONS[1..];
        for (extra, half) in [(40, 20), (80, 40), (150, 75), (400, 200)] {
            // Reč koja počinje sa `half` slova a, pa b, pa c. Posle c ima
            // još mnogo slova a: od njih nastaje ogroman broj načina za
            // početak, ali b i c više ne dolaze.
            let start = "a".repeat(half);
            let t = format!("{start}bc");
            check_with(fast, &format!("{start}bc{}", "a".repeat(extra)), &t, 1);
            // Ovde su ti načini čak ispred b, samo c nedostaje.
            check_with(fast, &format!("{}b{start}", "a".repeat(extra)), &t, 0);
        }
    }

    /// Najveći odgovor koji staje: C(33, 16) = 1 166 803 110.
    #[test]
    fn biggest_answer() {
        check_with(
            &SOLUTIONS[1..],
            &"a".repeat(33),
            &"a".repeat(16),
            1_166_803_110,
        );
    }

    #[test]
    fn longest() {
        let fast = &SOLUTIONS[1..];
        let a = "a".repeat(1000);
        check_with(fast, &a, &a, 1);
        check_with(fast, &a, &a[1..], 1000);
        check_with(fast, &a, &a[2..], 499_500);
        check_with(fast, &a, "aa", 499_500);
        check_with(fast, &a, "b", 0);
        check_with(fast, &"ab".repeat(500), &"ba".repeat(499), 1);
    }

    /// Nezavisna provera: svaki podskup mesta duže reči.
    #[test]
    fn random_against_all_subsets() {
        let mut seed = 7_u64;
        let mut random = |limit: usize| {
            seed = seed * 48_271 % 2_147_483_647;
            seed as usize % limit
        };
        for _ in 0..3_000 {
            let letters = 1 + random(3);
            let mut word = |most: usize| -> String {
                (0..random(most + 1))
                    .map(|_| (b'a' + random(letters) as u8) as char)
                    .collect()
            };
            let (s, t) = (word(10), word(5));
            let expected = (0..1_u32 << s.len())
                .filter(|mask| {
                    let kept = s.bytes().enumerate().filter(|(k, _)| mask >> k & 1 == 1);
                    kept.map(|(_, letter)| letter).eq(t.bytes())
                })
                .count() as i32;
            check(&s, &t, expected);
        }
    }

    /// Duge reči: brza rešenja se slažu i kad se odgovor premota.
    #[test]
    fn random_long() {
        let mut seed = 31_u64;
        let mut random = |limit: usize| {
            seed = seed * 48_271 % 2_147_483_647;
            seed as usize % limit
        };
        for _ in 0..300 {
            let letters = 1 + random(4);
            let mut word = |most: usize| -> String {
                (0..random(most + 1))
                    .map(|_| (b'a' + random(letters) as u8) as char)
                    .collect()
            };
            let (s, t) = (word(200), word(60));
            let expected = one_row::num_distinct(s.clone(), t.clone());
            check_with(&SOLUTIONS[1..], &s, &t, expected);
        }
    }
}
