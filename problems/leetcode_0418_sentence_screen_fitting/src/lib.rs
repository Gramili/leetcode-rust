//! LeetCode 418: Sentence Screen Fitting.
//! https://leetcode.com/problems/sentence-screen-fitting/
//!
//! Rečenica se ispisuje iznova i iznova na ekran od `rows` redova i `cols`
//! mesta u redu. Reči idu redom, ne dele se, a između dve u istom redu je
//! jedan razmak. Vrati koliko puta stane cela rečenica. Reči ima od 1 do
//! 100, svaka od 1 do 10 slova, a redova i mesta od 1 do 20.000.

pub mod cycle;
pub mod joined_text;
pub mod row_table;
pub mod word_by_word;

pub type Solution = fn(Vec<String>, i32, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("word_by_word", word_by_word::words_typing),
    ("row_table", row_table::words_typing),
    ("joined_text", joined_text::words_typing),
    ("cycle", cycle::words_typing),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(words: &[String], rows: i32, cols: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            let got = solve(words.to_vec(), rows, cols);
            assert_eq!(got, expected, "{name}: {words:?}, {rows} x {cols}");
        }
    }

    fn check_text(text: &str, rows: i32, cols: i32, expected: i32) {
        let words: Vec<String> = text.split(' ').map(String::from).collect();
        assert_eq!(by_definition(&words, rows, cols), expected, "uzor: {text}");
        check(&words, rows, cols, expected);
    }

    /// Nezavisan uzor: ekran se stvarno popuni tekstom, pa se reči prebroje.
    fn by_definition(words: &[String], rows: i32, cols: i32) -> i32 {
        let mut endless = words.iter().cycle().peekable();
        let mut screen: Vec<String> = Vec::new();
        for _ in 0..rows {
            let mut line = String::new();
            loop {
                let word = endless.peek().unwrap();
                let longer = if line.is_empty() {
                    word.to_string()
                } else {
                    format!("{line} {word}")
                };
                if longer.len() > cols as usize {
                    break;
                }
                line = longer;
                endless.next();
            }
            screen.push(line);
        }
        let shown = screen.iter().flat_map(|l| l.split_whitespace()).count();
        (shown / words.len()) as i32
    }

    fn random() -> impl FnMut(usize) -> usize {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        }
    }

    fn words(below: &mut impl FnMut(usize) -> usize, count: usize, longest: usize) -> Vec<String> {
        (0..count).map(|_| "x".repeat(1 + below(longest))).collect()
    }

    #[test]
    fn leetcode_examples() {
        check_text("hello world", 2, 8, 1);
        check_text("a bcd e", 3, 6, 2);
        check_text("i had apple pie", 4, 5, 1);
    }

    #[test]
    fn borders() {
        check_text("a", 1, 1, 1);
        check_text("ab", 1, 1, 0);
        check_text("a", 1, 2, 1); // drugo a bi tražilo i razmak
        check_text("a", 1, 3, 2);
        check_text("abc", 4, 3, 4); // reč tačno popuni red
        check_text("abc", 4, 6, 4);
        check_text("abc", 4, 7, 8);
        check_text("a bcdef", 9, 4, 0); // druga reč nikad ne staje
        check_text("abcdef a", 9, 4, 0); // ni prva
        check_text("ab cd", 3, 5, 3); // cela rečenica tačno popuni red
        check_text("ab cd", 1, 4, 0);
    }

    #[test]
    fn largest_inputs() {
        // Jedna reč od jednog slova: 10.000 u redu. Doslovno ispisivanje tu
        // ima 200 miliona koraka, pa se na najvećem ekranu proverava u
        // `examples/bench.rs`, gde je program optimizovan.
        let one = [String::from("a")];
        for (name, solve) in SOLUTIONS.into_iter().filter(|s| s.0 != "word_by_word") {
            assert_eq!(solve(one.to_vec(), 20_000, 20_000), 200_000_000, "{name}");
            assert_eq!(solve(one.to_vec(), 20_000, 19_999), 200_000_000, "{name}");
        }
        check(&one, 200, 20_000, 2_000_000);
        check(&one, 20_000, 200, 2_000_000);
        let long = vec!["abcdefghij".to_string(); 100];
        // 1.818 reči po redu, 3.636.000 ukupno
        check(&long, 2_000, 20_000, 36_360);
        check(&long, 20_000, 10, 200);
        check(&long, 20_000, 9, 0);
        check(&long, 1, 20_000, 18);
    }

    /// Svaka rečenica od najviše tri reči do četiri slova, na malom ekranu.
    #[test]
    fn every_small_screen() {
        for code in 1..125 {
            let sentence: Vec<String> = [code / 25, code / 5 % 5, code % 5]
                .into_iter()
                .filter(|&l| l > 0)
                .map(|l| "x".repeat(l))
                .collect();
            for rows in 1..=9 {
                for cols in 1..=14 {
                    let expected = by_definition(&sentence, rows, cols);
                    check(&sentence, rows, cols, expected);
                }
            }
        }
    }

    #[test]
    fn random_screens() {
        let mut below = random();
        for round in 0..1_500 {
            let count = 1 + below([4, 12, 100][round % 3]);
            let longest = [2, 6, 10][round / 3 % 3];
            let sentence = words(&mut below, count, longest);
            let (rows, cols) = (1 + below(300) as i32, 1 + below(120) as i32);
            let expected = by_definition(&sentence, rows, cols);
            check(&sentence, rows, cols, expected);
        }
    }

    /// Mnogo redova: ciklus se obiđe stotinama puta, i ostatak nije nula.
    #[test]
    fn many_rows() {
        let mut below = random();
        for _ in 0..40 {
            let count = 1 + below(100);
            let sentence = words(&mut below, count, 10);
            let (rows, cols) = (20_000 - below(50) as i32, 10 + below(60) as i32);
            let expected = by_definition(&sentence, rows, cols);
            check(&sentence, rows, cols, expected);
        }
    }
}
