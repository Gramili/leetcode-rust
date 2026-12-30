//! LeetCode 500: Keyboard Row.
//! https://leetcode.com/problems/keyboard-row/
//!
//! Izdvoj reči koje mogu da se otkucaju slovima samo jednog reda američke
//! tastature. Reči ima od 1 do 20, svaka ima od 1 do 100 engleskih slova,
//! velikih ili malih.

pub mod row_masks;
pub mod row_sets;
pub mod row_table;

pub type Solution = fn(Vec<String>) -> Vec<String>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("row_sets", row_sets::find_words),
    ("row_table", row_table::find_words),
    ("row_masks", row_masks::find_words),
];

#[cfg(test)]
mod tests {
    use super::*;

    const ROWS: [&str; 3] = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

    fn check(words: &[String], expected: &[String]) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(words.to_vec()), expected, "{name}: {words:?}");
        }
    }

    fn check_text(words: &str, expected: &str) {
        let list = |t: &str| t.split_whitespace().map(String::from).collect::<Vec<_>>();
        check(&list(words), &list(expected));
    }

    /// Uzor: iz reči se brišu slova jednog reda; ako ne ostane ništa,
    /// reč je cela iz njega.
    fn expected(words: &[String]) -> Vec<String> {
        let left = |w: &str, row: &str| {
            let upper = row.to_uppercase();
            w.replace(|c| row.contains(c) || upper.contains(c), "")
        };
        let good = |w: &&String| ROWS.iter().any(|row| left(w, row).is_empty());
        words.iter().filter(good).cloned().collect()
    }

    #[test]
    fn leetcode_examples() {
        check_text("Hello Alaska Dad Peace", "Alaska Dad");
        check_text("omk", "");
        check_text("adsdf sfd", "adsdf sfd");
    }

    /// Svako slovo samo je dobra reč, i veliko i malo.
    #[test]
    fn single_letters() {
        for letter in ('a'..='z').chain('A'..='Z') {
            let words = [letter.to_string()];
            check(&words, &words);
        }
    }

    /// Svaki par slova je dobar tačno kad su iz istog reda.
    #[test]
    fn letter_pairs() {
        for a in 'a'..='z' {
            for b in 'A'..='Z' {
                let low = b.to_ascii_lowercase();
                let same = ROWS.iter().any(|r| r.contains(a) && r.contains(low));
                let words = [format!("{a}{b}")];
                check(&words, if same { &words } else { &[] });
            }
        }
    }

    /// Najviše i najduže što zadatak dozvoljava; strano slovo na kraju.
    #[test]
    fn largest() {
        let good = vec!["Pq".repeat(50); 20];
        check(&good, &good);
        let bad = vec![format!("{}a", "q".repeat(99)); 20];
        check(&bad, &[]);
    }

    /// Jednake reči se ne spajaju, i redosled ostaje.
    #[test]
    fn duplicates_and_order() {
        check_text("zx qz Dad qw Dad", "zx Dad qw Dad");
    }

    #[test]
    fn random_inputs() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        };
        for _ in 0..2000 {
            let words: Vec<String> = (0..1 + next(20))
                .map(|_| {
                    // pretežno iz jednog reda, da bude i dobrih i loših
                    let (home, stray) = (ROWS[next(3)], next(3) == 0);
                    (0..1 + next(if stray { 12 } else { 100 }))
                        .map(|_| {
                            let row = if stray && next(4) == 0 {
                                ROWS[next(3)]
                            } else {
                                home
                            };
                            let c = char::from(row.as_bytes()[next(row.len())]);
                            if next(2) == 0 {
                                c.to_ascii_uppercase()
                            } else {
                                c
                            }
                        })
                        .collect()
                })
                .collect();
            check(&words, &expected(&words));
        }
    }
}
