//! LeetCode 79: Word Search.
//! https://leetcode.com/problems/word-search/
//!
//! Data je tabla slova i reč. Da li reč može da se pročita idući sa polja na
//! susedno polje (gore, dole, levo, desno), a da se nijedno ne ponovi?

pub mod bit_board;
pub mod mark_in_board;
pub mod reachable_first;
pub mod visited_table;

pub type Solver = fn(Vec<Vec<char>>, String) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("visited_table", visited_table::exist),
    ("mark_in_board", mark_in_board::exist),
    ("bit_board", bit_board::exist),
    ("reachable_first", reachable_first::exist),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(rows: &[&str], word: &str, expected: bool) {
        for (name, solve) in SOLUTIONS {
            let board = rows.iter().map(|row| row.chars().collect()).collect();
            let got = solve(board, word.to_string());
            assert_eq!(got, expected, "{name}: {rows:?} {word:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        let board = ["ABCE", "SFCS", "ADEE"];
        check(&board, "ABCCED", true);
        check(&board, "SEE", true);
        check(&board, "ABCB", false);
    }

    /// Prvi pokušaj ode pogrešnim putem, pa mora da se vrati.
    #[test]
    fn has_to_backtrack() {
        check(&["CAA", "AAA", "BCD"], "AAB", true);
        check(&["ABCE", "SFES", "ADEE"], "ABCESEEEFS", true);
        check(&["AB", "CD"], "ABDC", true);
        check(&["AB", "CD"], "ABCD", false);
    }

    /// Kraj jednog i početak sledećeg reda nisu susedi.
    #[test]
    fn rows_do_not_wrap() {
        check(&["XXA", "BXX"], "AB", false);
        check(&["XXXXXA", "BXXXXX"], "AB", false);
        check(&["A", "B", "C"], "ABC", true);
        check(&["ABC"], "CBA", true);
    }

    #[test]
    fn edges() {
        check(&["A"], "A", true);
        check(&["A"], "B", false);
        check(&["A"], "AA", false);
        check(&["aA"], "AA", false);
        check(&["AA", "AA"], "AAAAA", false);
    }

    /// Najveća tabla i najduža reč, uključujući i najteže slučajeve.
    #[test]
    fn largest_board() {
        let same = ["AAAAAA"; 6];
        check(&same, &"A".repeat(15), true);
        check(&same, "AAAAAAAAAAAAAAB", false);
        let mut corner = same;
        corner[5] = "AAAAAB";
        check(&corner, "AAAAAAAAAAAAAAB", true);
        // Oba kraja su jedinstvena, a dužina ima pogrešnu parnost.
        let ends = ["CAAAAA", "AAAAAA", "AAAAAA", "AAAAAA", "AAAAAA", "AAAAAB"];
        check(&ends, "CAAAAAAAAAB", true);
        check(&ends, "CAAAAAAAAAAB", false);
    }

    /// Nezavisna provera: svi putevi, polje po polje, bez rekurzije.
    fn by_paths(board: &[Vec<char>], word: &[char]) -> bool {
        let cells = || (0..board.len()).flat_map(|r| (0..board[0].len()).map(move |c| (r, c)));
        let mut paths: Vec<Vec<(usize, usize)>> = cells()
            .filter(|&(r, c)| board[r][c] == word[0])
            .map(|cell| vec![cell])
            .collect();
        for letter in &word[1..] {
            paths = paths
                .iter()
                .flat_map(|path| {
                    let (r, c) = path[path.len() - 1];
                    cells()
                        .filter(move |&(a, b)| {
                            a.abs_diff(r) + b.abs_diff(c) == 1
                                && board[a][b] == *letter
                                && !path.contains(&(a, b))
                        })
                        .map(|cell| [path.as_slice(), &[cell]].concat())
                })
                .collect();
        }
        !paths.is_empty()
    }

    #[test]
    fn random_boards_match_all_paths() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state % limit
        };
        let mut answers = [0; 2];
        for _ in 0..10_000 {
            let kinds = 1 + next(3);
            let (rows, cols, len) = (1 + next(4), 1 + next(4), 1 + next(8));
            let mut random = |len: u64| -> Vec<char> {
                (0..len)
                    .map(|_| ['a', 'B', 'c'][next(kinds) as usize])
                    .collect()
            };
            let board: Vec<Vec<char>> = (0..rows).map(|_| random(cols)).collect();
            let word = random(len);
            let expected = by_paths(&board, &word);
            answers[usize::from(expected)] += 1;
            for (name, solve) in SOLUTIONS {
                let got = solve(board.clone(), word.iter().collect());
                assert_eq!(got, expected, "{name}: {board:?} {word:?}");
            }
        }
        // Slučajni ulazi moraju da pokriju oba odgovora.
        assert!(answers.iter().all(|&n| n > 1_000), "{answers:?}");
    }
}
