//! LeetCode 10: Regular Expression Matching.
//! https://leetcode.com/problems/regular-expression-matching/
//!
//! Da li obrazac `p` opisuje ceo tekst `s`? Tačka odgovara bilo kom slovu,
//! a zvezdica znači nula ili više ponavljanja znaka ispred nje.

pub mod dp_row;
pub mod dp_table;
pub mod memo;
pub mod nfa;
pub mod recursive;

pub type Solver = fn(String, String) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 5] = [
    ("recursive", recursive::is_match),
    ("memo", memo::is_match),
    ("dp_table", dp_table::is_match),
    ("dp_row", dp_row::is_match),
    ("nfa", nfa::is_match),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, p: &str, expected: bool) {
        for (name, solve) in SOLUTIONS {
            let got = solve(s.to_string(), p.to_string());
            assert_eq!(got, expected, "{name}: s={s:?} p={p:?}");
        }
    }

    /// Nezavisno računanje, bez rekurzije: skup mesta u tekstu do kojih se
    /// stiže pošto se obradi jedan po jedan deo obrasca.
    fn reference(s: &str, p: &str) -> bool {
        let (s, p) = (s.as_bytes(), p.as_bytes());
        let mut reached = vec![false; s.len() + 1];
        reached[0] = true;
        let mut j = 0;
        while j < p.len() {
            let star = j + 1 < p.len() && p[j + 1] == b'*';
            let fits = |i: usize| p[j] == b'.' || p[j] == s[i];
            if star {
                for i in 0..s.len() {
                    reached[i + 1] |= reached[i] && fits(i);
                }
            } else {
                let before = reached.clone();
                reached[0] = false;
                for i in 0..s.len() {
                    reached[i + 1] = before[i] && fits(i);
                }
            }
            j += if star { 2 } else { 1 };
        }
        reached[s.len()]
    }

    #[test]
    fn leetcode_examples() {
        check("aa", "a", false);
        check("aa", "a*", true);
        check("ab", ".*", true);
        check("aab", "c*a*b", true);
        check("mississippi", "mis*is*p*.", false);
    }

    #[test]
    fn star_belongs_to_previous_char() {
        check("ab", "a*", false); // a* nije „a i bilo šta“
        check("b", "a*b", true); // nula ponavljanja
        check("", "a*b*.*", true);
        check("", ".", false); // tačka traži slovo
        check("aaa", "a*a", true); // zvezdica mora da ostavi jedno a
        check("aaa", "ab*a*c*a", true);
        check("abcd", "d*", false);
        check("xyz", ".*z", true);
    }

    /// Granica zadatka, 20 znakova sa obe strane, i raspored koji grubu
    /// rekurziju tera da isproba sve podele.
    #[test]
    fn many_stars_without_match() {
        check(&"a".repeat(20), &format!("{}b", "a*".repeat(9)), false);
        check(&"a".repeat(20), &"a*".repeat(10), true);
    }

    /// Svi tekstovi od a i b do dužine 4 i svi ispravni obrasci do pet
    /// delova, gde je deo jedno od: a, b, tačka, a*, b*, .*
    #[test]
    fn all_short_pairs() {
        let parts = ["a", "b", ".", "a*", "b*", ".*"];
        let mut patterns = vec![String::new()];
        let mut from = 0;
        for _ in 0..5 {
            let to = patterns.len();
            for k in from..to {
                for part in parts {
                    patterns.push(format!("{}{part}", patterns[k]));
                }
            }
            from = to;
        }
        let texts: Vec<String> = (0..=4_usize)
            .flat_map(|len| {
                (0..1_usize << len).map(move |code| {
                    (0..len)
                        .map(|k| if code >> k & 1 == 0 { 'a' } else { 'b' })
                        .collect()
                })
            })
            .collect();
        for p in &patterns {
            for s in &texts {
                check(s, p, reference(s, p));
            }
        }
    }
}
