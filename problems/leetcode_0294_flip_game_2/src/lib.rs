//! LeetCode 294: Flip Game II.
//! https://leetcode.com/problems/flip-game-ii/
//!
//! Tekst je od znakova + i -. Dvoje naizmenično pretvaraju dva susedna plusa
//! u dva minusa. Ko nema potez, gubi. Da li prvi igrač može sigurno da
//! pobedi? Tekst ima od 1 do 60 znakova.

pub mod backtracking;
pub mod memo;
pub mod part_lengths;
pub mod sprague_grundy;

pub type Solution = fn(String) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("backtracking", backtracking::can_win),
    ("memo", memo::can_win),
    ("part_lengths", part_lengths::can_win),
    ("sprague_grundy", sprague_grundy::can_win),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(state: &str, expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(state.to_string()), expected, "{name}: {state}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check("++++", true);
        check("+", false);
    }

    #[test]
    fn small() {
        check("-", false);
        check("++", true);
        check("+-+", false);
        check("----", false);
        check("+++++", false);
        check("++-++", false);
        check("++-+++", false);
        check("++++-++++", false);
        check("++++-+++", true);
        check("-++-", true);
    }

    /// Svi tekstovi do 13 znakova.
    #[test]
    fn all_short() {
        for n in 1..=13 {
            for bits in 0..1_u32 << n {
                let state: String = (0..n)
                    .map(|i| if bits >> i & 1 == 1 { '+' } else { '-' })
                    .collect();
                let expected = backtracking::can_win(state.clone());
                assert_eq!(memo::can_win(state.clone()), expected, "{state}");
                assert_eq!(part_lengths::can_win(state.clone()), expected, "{state}");
                assert_eq!(sprague_grundy::can_win(state.clone()), expected, "{state}");
            }
        }
    }

    #[test]
    fn random_longer() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..300 {
            let n = 14 + below(14);
            let text: String = (0..n)
                .map(|_| if below(5) == 0 { '-' } else { '+' })
                .collect();
            let expected = memo::can_win(text.clone());
            assert_eq!(part_lengths::can_win(text.clone()), expected, "{text}");
            assert_eq!(sprague_grundy::can_win(text.clone()), expected, "{text}");
        }
    }

    /// Sami plusevi, do najveće dužine: poraz samo za ove dužine.
    #[test]
    fn longest() {
        let losing = [1, 5, 9, 15, 21, 25, 29, 35, 39, 43, 55, 59];
        for n in 1..=60 {
            let expected = !losing.contains(&n);
            assert_eq!(sprague_grundy::can_win("+".repeat(n)), expected, "{n}");
            if n <= 45 {
                assert_eq!(part_lengths::can_win("+".repeat(n)), expected, "{n}");
            }
            if n <= 25 {
                assert_eq!(memo::can_win("+".repeat(n)), expected, "{n}");
            }
        }
        check(&"-".repeat(60), false);
        check(&"+-".repeat(30), false);
    }
}
