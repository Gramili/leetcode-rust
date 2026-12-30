//! LeetCode 353: Design Snake Game.
//! https://leetcode.com/problems/design-snake-game/
//!
//! Napravi `SnakeGame(width, height, food)` i potez u smeru U, D, L ili R.
//! Zmija kreće sa (0, 0), dužine 1. Potez vraća broj pojedene hrane, ili
//! -1 kad glava izađe sa table ili stane na telo. Tabla je do 10^4 x 10^4,
//! hrane je najviše 50, a poteza najviše 10^4.
//!
//! Na LeetCode-u se funkcija u drugim jezicima zove `move`, a to je u
//! Rustu rezervisana reč, pa je ovde `make_a_move`.

pub mod bit_table;
pub mod hash_set;
pub mod scan_queue;

/// Napravi igru, odigraj sve poteze i vrati sve rezultate. Staje posle
/// prvog -1, jer je tada igra gotova.
pub type Runner = fn(i32, i32, &[Vec<i32>], &str) -> Vec<i32>;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |width: i32, height: i32, food: &[Vec<i32>], moves: &str| -> Vec<i32> {
            let mut game = $module::SnakeGame::new(width, height, food.to_vec());
            let mut out = Vec::new();
            for direction in moves.chars() {
                out.push(game.make_a_move(direction.to_string()));
                if out.last() == Some(&-1) {
                    break;
                }
            }
            out
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 3] = [
    ("scan_queue", runner!(scan_queue)),
    ("hash_set", runner!(hash_set)),
    ("bit_table", runner!(bit_table)),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Prost oblik za poređenje: ceo put glave se pamti, a zmija je uvek
    /// poslednjih `score + 1` polja tog puta. Ništa se ne briše.
    fn reference(width: i32, height: i32, food: &[Vec<i32>], moves: &str) -> Vec<i32> {
        let mut path = vec![[0, 0]];
        let mut score = 0;
        let mut out = Vec::new();
        for direction in moves.chars() {
            let [r, c] = path[path.len() - 1];
            let head = match direction {
                'U' => [r - 1, c],
                'D' => [r + 1, c],
                'L' => [r, c - 1],
                _ => [r, c + 1],
            };
            let inside = (0..height).contains(&head[0]) && (0..width).contains(&head[1]);
            if inside && score < food.len() && food[score] == head {
                score += 1;
            }
            // Telo iza nove glave su poslednjih `score` polja starog puta.
            let behind = &path[path.len().saturating_sub(score)..];
            if !inside || behind.contains(&head) {
                out.push(-1);
                break;
            }
            path.push(head);
            out.push(score as i32);
        }
        out
    }

    fn check(width: i32, height: i32, food: &[Vec<i32>], moves: &str) -> Vec<i32> {
        let expected = reference(width, height, food, moves);
        for (name, run) in SOLUTIONS {
            let got = run(width, height, food, moves);
            assert_eq!(
                got, expected,
                "{name}: {width} x {height}, {food:?}, {moves}"
            );
        }
        expected
    }

    fn cells(list: &[[i32; 2]]) -> Vec<Vec<i32>> {
        list.iter().map(|c| c.to_vec()).collect()
    }

    #[test]
    fn leetcode_example() {
        let got = check(3, 2, &cells(&[[1, 2], [0, 1]]), "RDRULU");
        assert_eq!(got, [0, 0, 1, 1, 2, -1]);
    }

    /// Dužina 4 ide u krug 2 x 2: glava svaki put staje na polje koje rep
    /// upravo napušta. Sa dužinom 5 isti krug je sudar.
    #[test]
    fn the_tail_leaves_first() {
        let food = cells(&[[0, 1], [1, 1], [1, 0]]);
        assert_eq!(check(4, 3, &food, "RDLURDLU"), [1, 2, 3, 3, 3, 3, 3, 3]);
        let food = cells(&[[0, 1], [1, 1], [1, 0], [0, 2]]);
        assert_eq!(
            check(4, 3, &food, "RDLURRDLU"),
            [1, 2, 3, 3, 3, 4, 4, 4, -1]
        );
    }

    #[test]
    fn walls_and_turning_back() {
        for moves in ["U", "L", "RR", "DD"] {
            assert_eq!(check(2, 2, &[], moves).last(), Some(&-1), "{moves}");
        }
        assert_eq!(check(1, 1, &[], "R"), [-1]);
        // Dužina 1 i 2 smeju da se okrenu u mestu, dužina 3 ne sme.
        assert_eq!(check(5, 1, &[], "RLRL"), [0; 4]);
        assert_eq!(check(5, 1, &cells(&[[0, 1]]), "RLR"), [1, 1, 1]);
        assert_eq!(check(5, 1, &cells(&[[0, 1], [0, 2]]), "RRL"), [1, 2, -1]);
    }

    #[test]
    fn random() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        };
        let mut longest = 0;
        for _ in 0..20_000 {
            let (width, height) = (1 + below(6) as i32, 1 + below(6) as i32);
            // Hrana je često baš ispred zmije, inače bi retko porasla.
            let mut moves = String::new();
            let mut food = Vec::new();
            let (mut r, mut c) = (0, 0);
            for _ in 0..below(40) {
                let mut turn = below(4);
                // Potez pravo u zid prekida igru, pa neka bude ređi.
                for _ in 0..3 {
                    let out = [r == 0, r == height - 1, c == 0, c == width - 1];
                    if out[turn] {
                        turn = below(4);
                    }
                }
                moves.push(['U', 'D', 'L', 'R'][turn]);
                r += [-1, 1, 0, 0][turn];
                c += [0, 0, -1, 1][turn];
                if below(3) == 0 {
                    food.push(vec![r, c]);
                }
            }
            let got = check(width, height, &food, &moves);
            longest = longest.max(got.into_iter().max().unwrap_or(0));
        }
        assert!(longest >= 8, "zmija je porasla samo do {longest}");
    }

    /// Najveća tabla, najviše hrane i najviše poteza.
    #[test]
    fn largest() {
        let side = 10_000;
        let food: Vec<Vec<i32>> = (1..=50).map(|c| vec![0, c]).collect();
        let across = "R".repeat(9_999) + "D";
        assert_eq!(check(side, side, &food, &across).last(), Some(&50));
        let down = "R".repeat(50) + &"D".repeat(9_950);
        assert_eq!(check(side, side, &food, &down).last(), Some(&50));
        // Poslednje polje table, i izlazak odmah iza njega.
        let corner = "R".repeat(299) + &"D".repeat(299);
        assert_eq!(check(300, 300, &food, &(corner + "R")).last(), Some(&-1));
    }
}
