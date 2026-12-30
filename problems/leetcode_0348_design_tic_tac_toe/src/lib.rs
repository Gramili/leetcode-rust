//! LeetCode 348: Design Tic-Tac-Toe.
//! https://leetcode.com/problems/design-tic-tac-toe/
//!
//! Napravi `TicTacToe(n)` za igru dva igrača na tabli n × n. Potez
//! `move(row, col, player)` upiše znak igrača i vrati njegov broj ako je
//! time popunio ceo red, kolonu ili dijagonalu, a inače 0. Tabla je od
//! 2 × 2 do 100 × 100, svi potezi su ispravni (prazno polje, igra još
//! traje), a ima ih najviše n². Dodatno: brže od O(n²) po potezu.
//!
//! `move` je u Rustu rezervisana reč, pa se funkcija zove `make_a_move`.

pub mod counters;
pub mod full_scan;
pub mod last_lines;

/// Red, kolona i igrač (1 ili 2).
pub type Move = (i32, i32, i32);

/// Odigraj poteze redom na novoj tabli i dopiši šta je svaki vratio.
pub type Runner = fn(i32, &[Move], &mut Vec<i32>);

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |n: i32, moves: &[Move], out: &mut Vec<i32>| {
            let mut game = $module::TicTacToe::new(n);
            for &(row, col, player) in moves {
                out.push(game.make_a_move(row, col, player));
            }
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 3] = [
    ("full_scan", runner!(full_scan)),
    ("last_lines", runner!(last_lines)),
    ("counters", runner!(counters)),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Prost oblik: spisak svih linija, i skup polja svakog igrača.
    fn simple(n: i32, moves: &[Move]) -> Vec<i32> {
        let mut lines: Vec<Vec<(i32, i32)>> = Vec::new();
        for i in 0..n {
            lines.push((0..n).map(|j| (i, j)).collect());
            lines.push((0..n).map(|j| (j, i)).collect());
        }
        lines.push((0..n).map(|i| (i, i)).collect());
        lines.push((0..n).map(|i| (i, n - 1 - i)).collect());
        let mut taken = [(); 3].map(|()| std::collections::HashSet::new());
        let turn = |&(row, col, player): &Move| {
            let mine = &mut taken[player as usize];
            mine.insert((row, col));
            let won = lines.iter().any(|l| l.iter().all(|p| mine.contains(p)));
            if won { player } else { 0 }
        };
        moves.iter().map(turn).collect()
    }

    fn run_all(n: i32, moves: &[Move]) -> Vec<Vec<i32>> {
        let run = |(_, run): (&str, Runner)| {
            let mut out = Vec::new();
            run(n, moves, &mut out);
            out
        };
        SOLUTIONS.map(run).to_vec()
    }

    fn check(n: i32, moves: &[Move]) -> i32 {
        let expected = simple(n, moves);
        for (got, (name, _)) in run_all(n, moves).iter().zip(SOLUTIONS) {
            assert_eq!(*got, expected, "{name}: {n} {moves:?}");
        }
        expected.last().copied().unwrap_or(0)
    }

    #[test]
    fn leetcode_example() {
        let moves = [
            (0, 0, 1),
            (0, 2, 2),
            (2, 2, 1),
            (1, 1, 2),
            (2, 0, 1),
            (1, 0, 2),
            (2, 1, 1),
        ];
        assert_eq!(simple(3, &moves), [0, 0, 0, 0, 0, 0, 1]);
        check(3, &moves);
    }

    #[test]
    fn every_line_wins() {
        for n in 2..=6 {
            for player in [1, 2] {
                for i in 0..n {
                    let row: Vec<Move> = (0..n).map(|j| (i, j, player)).collect();
                    let col: Vec<Move> = (0..n).map(|j| (j, i, player)).collect();
                    assert_eq!(check(n, &row), player);
                    assert_eq!(check(n, &col), player);
                }
                let main: Vec<Move> = (0..n).map(|i| (i, i, player)).collect();
                let anti: Vec<Move> = (0..n).map(|i| (i, n - 1 - i, player)).collect();
                assert_eq!(check(n, &main), player);
                assert_eq!(check(n, &anti), player);
            }
        }
    }

    /// Pun red sa oba znaka nije pobeda, a jedan potez sme da završi dve
    /// linije odjednom.
    #[test]
    fn mixed_and_double() {
        assert_eq!(check(3, &[(0, 0, 1), (0, 1, 2), (0, 2, 1)]), 0);
        let double = [(0, 1, 1), (1, 1, 2), (0, 2, 1), (2, 2, 2), (1, 0, 1)];
        let mut double = double.to_vec();
        double.extend([(1, 2, 2), (2, 0, 1), (2, 1, 2), (0, 0, 1)]);
        assert_eq!(check(3, &double), 1);
        assert_eq!(check(2, &[(0, 0, 1), (0, 1, 2), (1, 1, 1)]), 1);
        assert_eq!(check(3, &[]), 0);
    }

    fn below(state: &mut u64, limit: usize) -> usize {
        *state ^= *state << 13;
        *state ^= *state >> 7;
        *state ^= *state << 17;
        (*state >> 20) as usize % limit
    }

    /// Slučajna partija: potezi naizmenično, do pobede ili pune table.
    fn random_game(n: i32, state: &mut u64) -> Vec<Move> {
        let mut free: Vec<(i32, i32)> = (0..n * n).map(|i| (i / n, i % n)).collect();
        let mut moves = Vec::new();
        while !free.is_empty() {
            let (row, col) = free.swap_remove(below(state, free.len()));
            moves.push((row, col, 1 + moves.len() as i32 % 2));
        }
        // Seče je prost oblik, a ne rešenje koje se proverava.
        let out = simple(n, &moves);
        moves.truncate(
            out.iter()
                .position(|&w| w != 0)
                .map_or(moves.len(), |i| i + 1),
        );
        moves
    }

    #[test]
    fn random_games() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut results = [0; 3];
        for _ in 0..6_000 {
            let n = 2 + below(&mut state, 4) as i32;
            let moves = random_game(n, &mut state);
            results[check(n, &moves) as usize] += 1;
        }
        // Slučajne partije pokrivaju sva tri ishoda.
        assert!(results.iter().all(|&count| count > 100), "{results:?}");
    }

    /// Najveća tabla: šahovnica bez pobednika, i pobeda poslednjim potezom.
    #[test]
    fn largest() {
        let n = 100;
        let cells = (0..n * n).map(|i| (i / n, i % n));
        let chess: Vec<Move> = cells
            .map(|(r, c)| (r, c, 1 + (r / 2 + c) % 2))
            .filter(|&(r, c, _)| (r, c) != (99, 99))
            .collect();
        for out in run_all(n, &chess) {
            assert!(out.iter().all(|&w| w == 0));
        }
        // Prvi drži celu kolonu 0 osim ugla, drugi ostalo naizmenično.
        let mut long: Vec<Move> = (1..n)
            .flat_map(|r| [(r, 0, 1), (r, 1 + r % 99, 2)])
            .collect();
        long.push((0, 0, 1));
        for out in run_all(n, &long) {
            assert_eq!(out.last(), Some(&1));
            assert_eq!(out.iter().filter(|&&w| w != 0).count(), 1);
        }
    }
}
