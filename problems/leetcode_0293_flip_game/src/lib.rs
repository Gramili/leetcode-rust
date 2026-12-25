//! LeetCode 293: Flip Game.
//! https://leetcode.com/problems/flip-game/
//!
//! Red ima samo znakove `+` i `-`. Potez okrene dva susedna plusa u dva
//! minusa. Vrati sve redove koji mogu da nastanu jednim potezom. Red ima od
//! 1 do 500 znakova.

pub mod char_by_char;
pub mod flip_and_undo;
pub mod three_pieces;

pub type Solution = fn(String) -> Vec<String>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("char_by_char", char_by_char::generate_possible_next_moves),
    ("three_pieces", three_pieces::generate_possible_next_moves),
    ("flip_and_undo", flip_and_undo::generate_possible_next_moves),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(row: &str, expected: &[String]) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(row.to_string()), expected, "{name}: {row:?}");
        }
    }

    /// Uzor sa bitovima: jedinica je plus, a potez briše dve susedne.
    fn expected(row: u32, n: u32) -> Vec<String> {
        (1..n)
            .map(|right| 0b11 << (right - 1))
            .filter(|pair| row & pair == *pair)
            .map(|pair| spell(row & !pair, n))
            .collect()
    }

    fn spell(row: u32, n: u32) -> String {
        (0..n)
            .map(|k| if row >> k & 1 == 1 { '+' } else { '-' })
            .collect()
    }

    #[test]
    fn leetcode_examples() {
        check("++++", &["--++", "+--+", "++--"].map(String::from));
        check("+", &[]);
    }

    #[test]
    fn borders() {
        check("-", &[]);
        check("--", &[]);
        check("+-", &[]);
        check("+-+", &[]);
        check("++", &["--".to_string()]);
        // parovi se preklapaju: traženje bez preklapanja bi našlo samo jedan
        check("+++", &["--+", "+--"].map(String::from));
        check("-++-", &["----".to_string()]);
    }

    /// Svi redovi do dvanaest znakova.
    #[test]
    fn every_short_row() {
        for n in 1..=12 {
            for row in 0..1 << n {
                check(&spell(row, n), &expected(row, n));
            }
        }
    }

    #[test]
    fn longest() {
        for (name, solve) in SOLUTIONS {
            let moves = solve("+".repeat(500));
            assert_eq!(moves.len(), 499, "{name}");
            for (i, row) in moves.iter().enumerate() {
                assert_eq!(row.len(), 500, "{name}");
                assert_eq!(row.find('-'), Some(i), "{name}");
                assert_eq!(row.matches('-').count(), 2, "{name}");
                assert_eq!(&row[i..i + 2], "--", "{name}");
            }
            assert!(solve("+-".repeat(250)).is_empty(), "{name}");
        }
    }
}
