//! LeetCode 488: Zuma Game.
//! https://leetcode.com/problems/zuma-game/
//!
//! Na tabli je red kuglica u pet boja, a u ruci još nekoliko. Kuglica iz
//! ruke se ubacuje na bilo koje mesto; tri ili više istih zaredom nestaju, i
//! tako dok ima šta. Traži se najmanje kuglica kojima se tabla isprazni.
//! Tabla ima od 1 do 16 kuglica, a ruka od 1 do 5.

pub mod bounded_search;
pub mod breadth_first;
pub mod pruned_breadth_first;

pub type Solution = fn(String, String) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("breadth_first", breadth_first::find_min_step),
    ("pruned_breadth_first", pruned_breadth_first::find_min_step),
    ("bounded_search", bounded_search::find_min_step),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::{HashMap, HashSet};

    const COLORS: [char; 5] = ['R', 'Y', 'B', 'G', 'W'];

    fn check(board: &str, hand: &str, expected: i32) {
        for (name, solve) in SOLUTIONS {
            let got = solve(board.to_string(), hand.to_string());
            assert_eq!(got, expected, "{name}: {board}, {hand}");
        }
    }

    /// Prost oblik nad tekstom: briše prvu grupu koju nađe, pa opet iz
    /// početka, i proba svaku kuglicu na svakom mestu.
    fn simple(board: &str, hand: &str, known: &mut HashMap<(String, String), i32>) -> i32 {
        if board.is_empty() {
            return 0;
        }
        let key = (board.to_string(), hand.to_string());
        if let Some(&answer) = known.get(&key) {
            return answer;
        }
        let mut best = -1;
        for (k, ball) in hand.char_indices() {
            let rest = format!("{}{}", &hand[..k], &hand[k + 1..]);
            for at in 0..=board.len() {
                let mut row = format!("{}{ball}{}", &board[..at], &board[at..]);
                while let Some((from, to)) = group(&row) {
                    row.replace_range(from..to, "");
                }
                let after = simple(&row, &rest, known);
                if after >= 0 && (best < 0 || after + 1 < best) {
                    best = after + 1;
                }
            }
        }
        known.insert(key, best);
        best
    }

    /// Prva deonica od bar tri iste.
    fn group(row: &str) -> Option<(usize, usize)> {
        let balls = row.as_bytes();
        let mut from = 0;
        while from < balls.len() {
            let same = balls[from..].iter().take_while(|&&b| b == balls[from]);
            let to = from + same.count();
            if to - from >= 3 {
                return Some((from, to));
            }
            from = to;
        }
        None
    }

    fn expected(board: &str, hand: &str) -> i32 {
        simple(board, hand, &mut HashMap::new())
    }

    /// Sve table od `n` kuglica bez tri iste zaredom, u `colors` boja. Boje
    /// se pojavljuju redom, jer imena boja ne menjaju odgovor.
    fn boards(n: usize, colors: usize) -> Vec<String> {
        let mut all = vec![(String::new(), 0)];
        for _ in 0..n {
            all = all
                .into_iter()
                .flat_map(|(row, used)| {
                    (0..colors.min(used + 1))
                        .map(move |c| (format!("{row}{}", COLORS[c]), used.max(c + 1)))
                })
                .filter(|(row, _)| group(row).is_none())
                .collect();
        }
        all.into_iter().map(|(row, _)| row).collect()
    }

    /// Sve ruke od 1 do `most` kuglica u `colors` boja, bez obzira na red.
    fn hands(most: usize, colors: usize) -> Vec<String> {
        let mut all = Vec::new();
        let mut last = vec![(String::new(), 0)];
        for _ in 0..most {
            last = last
                .into_iter()
                .flat_map(|(hand, from)| {
                    (from..colors).map(move |c| (format!("{hand}{}", COLORS[c]), c))
                })
                .collect();
            all.extend(last.iter().map(|(hand, _)| hand.clone()));
        }
        all
    }

    struct Random(u64);

    impl Random {
        fn below(&mut self, limit: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 % limit as u64) as usize
        }

        /// Tabla bez tri iste; `pairs` je koliko često ide par, u procentima.
        fn board(&mut self, n: usize, colors: usize, pairs: usize) -> String {
            let mut row = String::new();
            while row.len() < n {
                let ball = COLORS[self.below(colors)];
                if row.ends_with(ball) {
                    continue;
                }
                row.push(ball);
                if row.len() < n && self.below(100) < pairs {
                    row.push(ball);
                }
            }
            row
        }

        fn hand(&mut self, n: usize, colors: usize) -> String {
            (0..n).map(|_| COLORS[self.below(colors)]).collect()
        }
    }

    #[test]
    fn leetcode_examples() {
        check("WRRBBW", "RB", -1);
        check("WWRRBBWW", "WRBRW", 2);
        check("G", "GGGGG", 2);
        check("RBYYBBRRB", "YRBGB", 3);
    }

    /// Dopunjavanje para do tri ovde nije dovoljno: treba i pregrada.
    #[test]
    fn splitting_a_pair() {
        assert_eq!(expected("RRWWRRBBRR", "WB"), 2);
        check("RRWWRRBBRR", "WB", 2);
        check("RRYGGYYRRYYGGYRR", "GGBBB", 5);
    }

    #[test]
    fn edges() {
        check("R", "R", -1);
        check("R", "RR", 2);
        check("RR", "R", 1);
        check("RR", "Y", -1);
        check("RYR", "RYY", 3);
        check("RRYYRR", "Y", 1); // lanac: YYY, pa RRRR
        check("RRYYRR", "R", -1); // jedna R skine samo svoj kraj
        check("WWGWGW", "GWBWR", 3);
    }

    /// Sve table do 6 kuglica i sve ruke do 3, u tri boje.
    #[test]
    fn every_small_input() {
        let hands = hands(3, 3);
        for n in 1..=6 {
            for board in boards(n, 3) {
                let mut known = HashMap::new();
                for hand in &hands {
                    check(&board, hand, simple(&board, hand, &mut known));
                }
            }
        }
    }

    #[test]
    fn random_inputs() {
        let mut random = Random(488);
        for round in 0..250 {
            let colors = 2 + round % 4;
            let board = random.board(1 + round % 10, colors, 60);
            let hand = random.hand(1 + round % 4, colors);
            check(&board, &hand, expected(&board, &hand));
        }
    }

    /// Najduža tabla i puna ruka: dva brža rešenja jedno protiv drugog.
    #[test]
    fn longest_boards() {
        let mut random = Random(16);
        let mut answers = HashSet::new();
        for round in 0..300 {
            let colors = 2 + round % 3;
            let board = random.board(13 + round % 4, colors, 85);
            let hand = random.hand(5, colors);
            let answer = bounded_search::find_min_step(board.clone(), hand.clone());
            let pruned = pruned_breadth_first::find_min_step(board.clone(), hand.clone());
            assert_eq!(pruned, answer, "{board}, {hand}");
            answers.insert(answer);
        }
        assert!(answers.len() >= 5, "{answers:?}");
    }

    #[test]
    fn largest() {
        check("RRYYRRYYRRYYRRYY", "RRRYY", 2);
        for (board, hand) in [("RRGGBBYYWWRRGGBB", "RGBYW"), ("RYBGWRYBGWRYBGWR", "RYBGW")] {
            for solve in [
                pruned_breadth_first::find_min_step,
                bounded_search::find_min_step,
            ] {
                assert_eq!(solve(board.to_string(), hand.to_string()), -1);
            }
        }
    }
}
