//! LeetCode 68: Text Justification.
//! https://leetcode.com/problems/text-justification/
//!
//! Složi reči u redove tačno zadate širine, sa poravnatom i levom i desnom
//! ivicom. Višak razmaka ide levim prazninama, a poslednji red uz levu ivicu.

pub mod divide_spaces;
pub mod space_by_space;
pub mod word_positions;

pub type Solver = fn(Vec<String>, i32) -> Vec<String>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("space_by_space", space_by_space::full_justify),
    ("word_positions", word_positions::full_justify),
    ("divide_spaces", divide_spaces::full_justify),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(text: &str, width: i32, expected: &[&str]) {
        let words: Vec<String> = text.split_whitespace().map(String::from).collect();
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(words.clone(), width), expected, "{name}: {text:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(
            "This is an example of text justification.",
            16,
            &["This    is    an", "example  of text", "justification.  "],
        );
        check(
            "What must be acknowledgment shall be",
            16,
            &["What   must   be", "acknowledgment  ", "shall be        "],
        );
        check(
            "Science is what we understand well enough to explain to a computer. \
             Art is everything else we do",
            20,
            &[
                "Science  is  what we",
                "understand      well",
                "enough to explain to",
                "a  computer.  Art is",
                "everything  else  we",
                "do                  ",
            ],
        );
    }

    #[test]
    fn one_word() {
        check("a", 1, &["a"]);
        check("a", 3, &["a  "]);
        check("abc", 3, &["abc"]);
    }

    /// Reč staje tačno do ivice, ili joj fali jedno mesto.
    #[test]
    fn exact_fit() {
        check("ab cd", 5, &["ab cd"]);
        check("ab cd", 4, &["ab  ", "cd  "]);
        check("ab cd ef", 5, &["ab cd", "ef   "]);
        check("a b c", 1, &["a", "b", "c"]);
    }

    /// Višak razmaka ide levim prazninama, a poslednji red se ne širi.
    #[test]
    fn extra_spaces_go_left() {
        check("a b c d eeeeeeeee", 9, &["a  b  c d", "eeeeeeeee"]);
        check("a b c", 8, &["a b c   "]);
    }

    /// Nezavisna provera pravila, bez ponavljanja računa iz rešenja.
    fn verify(words: &[String], width: usize, lines: &[String]) {
        let mut used = 0;
        for (row, line) in lines.iter().enumerate() {
            assert_eq!(line.len(), width);
            let inside: Vec<&str> = line.split_whitespace().collect();
            let next = used + inside.len();
            assert!(!inside.is_empty());
            assert!(inside.iter().eq(&words[used..next]));

            let tight = inside.join(" ").len();
            let last = row + 1 == lines.len();
            if !last {
                // Sledeća reč zaista nije mogla da stane.
                assert!(tight + 1 + words[next].len() > width);
            }
            if last || inside.len() == 1 {
                assert_eq!(line.trim_end(), inside.join(" "));
            } else {
                // Svaki niz razmaka između dve reči, sleva nadesno.
                let gaps: Vec<usize> = line
                    .split(|c: char| c != ' ')
                    .filter(|gap| !gap.is_empty())
                    .map(str::len)
                    .collect();
                assert_eq!(gaps.len(), inside.len() - 1);
                assert!(gaps.is_sorted_by(|a, b| a >= b), "{line:?}");
                assert!(gaps[0] - gaps[gaps.len() - 1] <= 1, "{line:?}");
            }
            used = next;
        }
        assert_eq!(used, words.len());
    }

    #[test]
    fn random_texts_follow_the_rules() {
        let mut state = 88_172_645_463_325_252_u64;
        let mut next = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state % limit as u64) as usize
        };
        for _ in 0..4_000 {
            let width = 1 + next(40);
            let longest = 1 + next(width.min(20));
            let words: Vec<String> = (0..1 + next(40))
                .map(|_| "abcdefghijklmnopqrst"[..1 + next(longest)].to_string())
                .collect();
            for (name, solve) in SOLUTIONS {
                let lines = solve(words.clone(), width as i32);
                println!("{name}: {words:?}, {width}");
                verify(&words, width, &lines);
            }
        }
    }

    #[test]
    fn largest_allowed_input() {
        for length in [1, 7, 20] {
            let words = vec!["x".repeat(length); 300];
            for (_, solve) in SOLUTIONS {
                verify(&words, 100, &solve(words.clone(), 100));
            }
        }
    }
}
