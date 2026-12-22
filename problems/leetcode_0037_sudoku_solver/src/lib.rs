//! LeetCode 37: Sudoku Solver.
//! https://leetcode.com/problems/sudoku-solver/
//!
//! Popuni prazna polja table 9 × 9 tako da svaki red, svaka kolona i svaki
//! kvadrat 3 × 3 imaju sve cifre od 1 do 9. Prazno polje je tačka, a tabla
//! se menja na mestu. Garantovano je da postoji tačno jedno rešenje.

// Potpis sa `&mut Vec` propisuje LeetCode, i kad bi isečak bio dovoljan.
#![allow(clippy::ptr_arg)]

pub mod exact_cover;
pub mod fewest_first;
pub mod in_order;
pub mod propagation;

pub type Solver = fn(&mut Vec<Vec<char>>);

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("in_order", in_order::solve_sudoku),
    ("fewest_first", fewest_first::solve_sudoku),
    ("exact_cover", exact_cover::solve_sudoku),
    ("propagation", propagation::solve_sudoku),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn board(text: &str) -> Vec<Vec<char>> {
        let cells: Vec<char> = text.chars().filter(|c| !c.is_whitespace()).collect();
        assert_eq!(cells.len(), 81);
        cells.chunks(9).map(<[char]>::to_vec).collect()
    }

    /// Svaka celina ima sve cifre, a zadate cifre su ostale na mestu.
    fn check(given: &[Vec<char>], solutions: &[(&str, Solver)]) -> Vec<Vec<char>> {
        let solved: Vec<_> = solutions
            .iter()
            .map(|(name, solve)| {
                let mut b = given.to_vec();
                solve(&mut b);
                for u in 0..9 {
                    let full = |cells: [char; 9]| ('1'..='9').all(|d| cells.contains(&d));
                    let (top, left) = (u / 3 * 3, u % 3 * 3);
                    assert!(
                        full(std::array::from_fn(|i| b[u][i]))
                            && full(std::array::from_fn(|i| b[i][u]))
                            && full(std::array::from_fn(|i| b[top + i / 3][left + i % 3])),
                        "{name}: {b:?}"
                    );
                }
                for (was, now) in given.iter().flatten().zip(b.iter().flatten()) {
                    assert!(*was == '.' || was == now, "{name}: {b:?}");
                }
                b
            })
            .collect();
        assert!(solved.windows(2).all(|pair| pair[0] == pair[1]));
        solved.into_iter().next().unwrap()
    }

    #[test]
    fn example() {
        let given = board(
            "53..7.... 6..195... .98....6. 8...6...3 4..8.3..1 \
             7...2...6 .6....28. ...419..5 ....8..79",
        );
        let expected = board(
            "534678912 672195348 198342567 859761423 426853791 \
             713924856 961537284 287419635 345286179",
        );
        assert_eq!(check(&given, &SOLUTIONS), expected);
    }

    #[test]
    fn one_empty_and_none() {
        let mut full = board(
            "534678912 672195348 198342567 859761423 426853791 \
             713924856 961537284 287419635 345286179",
        );
        check(&full, &SOLUTIONS);
        full[8][8] = '.';
        check(&full, &SOLUTIONS);
    }

    #[test]
    fn hard_boards() {
        for text in [
            "1....7.9. .3..2...8 ..96..5.. ..53..9.. .1..8...2 6....4... 3......1. .4......7 ..7...3..",
            "..53..... 8......2. .7..1.5.. 4....53.. .1..7...6 ..32...8. .6.5....9 ..4....3. .....97..",
        ] {
            check(&board(text), &SOLUTIONS);
        }
        // Na ovima je pretraga redom prespora za test bez optimizacije.
        for text in [
            "8........ ..36..... .7..9.2.. .5...7... ....457.. ...1...3. ..1....68 ..85...1. .9....4..",
            ".......39 .....1..5 ..3.5.8.. ..8.9...6 .7...2... 1..4..... ..9.8..5. .2....6.. 4..7.....",
        ] {
            check(&board(text), &SOLUTIONS[1..]);
        }
    }

    /// Table sa 17 zadatih cifara; pretraga redom je ovde prespora za test.
    #[test]
    fn seventeen_clues() {
        for text in [
            "......... .....3.85 ..1.2.... ...5.7... ..4...1.. .9....... 5......73 ..2.1.... ....4...9",
            ".......1. 4........ .2....... ....5.4.7 ..8...3.. ..1.9.... 3..4..2.. .5.1..... ...8.6...",
            ".......12 ....35... ...6...7. 7.....3.. ...4..8.. 1........ ...12.... .8.....4. .5....6..",
        ] {
            check(&board(text), &SOLUTIONS[1..]);
        }
    }

    /// Rešena tabla iz koje se nasumično brišu cifre, sve dok je rešenje
    /// jedinstveno. Brojanje rešenja je nezavisno od rešenja zadatka.
    #[test]
    fn random_boards() {
        fn count(b: &mut Vec<Vec<char>>, limit: usize) -> usize {
            let options = |b: &[Vec<char>], at: usize| -> Vec<char> {
                let (r, c) = (at / 9, at % 9);
                ('1'..='9')
                    .filter(|&d| {
                        (0..9).all(|i| {
                            b[r][i] != d
                                && b[i][c] != d
                                && b[r / 3 * 3 + i / 3][c / 3 * 3 + i % 3] != d
                        })
                    })
                    .collect()
            };
            let next = (0..81)
                .filter(|at| b[at / 9][at % 9] == '.')
                .map(|at| (options(b, at), at))
                .min_by_key(|(free, _)| free.len());
            let Some((free, at)) = next else { return 1 };
            let mut total = 0;
            for digit in free {
                b[at / 9][at % 9] = digit;
                total += count(b, limit - total);
                b[at / 9][at % 9] = '.';
                if total >= limit {
                    break;
                }
            }
            total
        }
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut next = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 33) % limit) as usize
        };
        let full = board(
            "534678912 672195348 198342567 859761423 426853791 \
             713924856 961537284 287419635 345286179",
        );
        for _ in 0..40 {
            let mut given = full.clone();
            for _ in 0..70 {
                let at = next(81);
                let was = std::mem::replace(&mut given[at / 9][at % 9], '.');
                if count(&mut given, 2) > 1 {
                    given[at / 9][at % 9] = was;
                }
            }
            assert_eq!(check(&given, &SOLUTIONS), full);
        }
    }
}
