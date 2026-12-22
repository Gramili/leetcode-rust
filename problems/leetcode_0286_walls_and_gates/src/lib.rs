//! LeetCode 286: Walls and Gates.
//! https://leetcode.com/problems/walls-and-gates/
//!
//! Tabela m × n (do 250 × 250) ima zidove (-1), vrata (0) i prazne sobe
//! (2^31 - 1). U svaku praznu sobu se upiše broj koraka do najbližih vrata,
//! a soba iz koje se do vrata ne može ostaje kakva jeste.

// Potpis sa `&mut Vec` propisuje LeetCode, i kad bi isečak bio dovoljan.
#![allow(clippy::ptr_arg)]

pub mod all_gates;
pub mod from_gates;
pub mod from_rooms;
pub mod sweeps;

pub type Solver = fn(&mut Vec<Vec<i32>>);

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("from_rooms", from_rooms::walls_and_gates),
    ("from_gates", from_gates::walls_and_gates),
    ("sweeps", sweeps::walls_and_gates),
    ("all_gates", all_gates::walls_and_gates),
];

/// Najgori raspored za posebnu pretragu od svakih vrata. Hodnik ide kroz
/// celu tabelu; u gornjoj polovini su uz njega vrata, i svaka sledeća su
/// bliža ostatku hodnika, pa svaka popravljaju sve sobe iza sebe.
pub fn corridor(n: usize) -> Vec<Vec<i32>> {
    const EMPTY: i32 = i32::MAX;
    let mut rooms = vec![vec![-1; n]; n];
    let mut r = 0;
    let mut to_right = true;
    while r < n {
        rooms[r].fill(EMPTY);
        // desno hodnik prolazi iznad vrata, levo se samo vraća
        let gates = to_right && r < n / 2;
        let gap = if gates { 3 } else { 2 };
        if r + gap >= n {
            break;
        }
        let end = if to_right { n - 1 } else { 0 };
        for row in &mut rooms[r + 1..r + gap] {
            row[end] = EMPTY;
        }
        if gates {
            rooms[r + 1][..n - 1].fill(0);
        }
        r += gap;
        to_right = !to_right;
    }
    rooms
}

#[cfg(test)]
mod tests {
    use super::*;

    const E: i32 = i32::MAX;

    fn check(rooms: &[Vec<i32>], expected: &[Vec<i32>]) {
        for (name, solve) in SOLUTIONS {
            let mut copy = rooms.to_vec();
            solve(&mut copy);
            assert_eq!(copy, expected, "{name}: {rooms:?}");
        }
    }

    /// Prost oblik: ponavljaj „najmanji sused plus jedan“ dok se menja.
    fn slow(rooms: &[Vec<i32>]) -> Vec<Vec<i32>> {
        let mut now = rooms.to_vec();
        loop {
            let old = now.clone();
            for r in 0..old.len() {
                for c in 0..old[0].len() {
                    for (y, x) in [(r + 1, c), (r, c + 1)] {
                        if y == old.len() || x == old[0].len() {
                            continue;
                        }
                        let (a, b) = (old[r][c], old[y][x]);
                        if (0..E).contains(&a) && b > a + 1 {
                            now[y][x] = now[y][x].min(a + 1);
                        }
                        if (0..E).contains(&b) && a > b + 1 {
                            now[r][c] = now[r][c].min(b + 1);
                        }
                    }
                }
            }
            if now == old {
                return now;
            }
        }
    }

    #[test]
    fn leetcode_examples() {
        check(
            &[
                vec![E, -1, 0, E],
                vec![E, E, E, -1],
                vec![E, -1, E, -1],
                vec![0, -1, E, E],
            ],
            &[
                vec![3, -1, 0, 1],
                vec![2, 2, 1, -1],
                vec![1, -1, 2, -1],
                vec![0, -1, 3, 4],
            ],
        );
        check(&[vec![-1]], &[vec![-1]]);
    }

    #[test]
    fn small_and_closed() {
        check(&[vec![E]], &[vec![E]]);
        check(&[vec![0]], &[vec![0]]);
        check(&[vec![E, E, E]], &[vec![E, E, E]]);
        check(&[vec![E, E, 0]], &[vec![2, 1, 0]]);
        check(&[vec![0], vec![E], vec![E]], &[vec![0], vec![1], vec![2]]);
        // soba iza zida, i soba do koje se stiže samo unazad
        check(&[vec![E, -1, E, 0]], &[vec![E, -1, 1, 0]]);
        check(
            &[vec![E, E, E], vec![E, -1, -1], vec![E, E, 0]],
            &[vec![4, 5, 6], vec![3, -1, -1], vec![2, 1, 0]],
        );
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..5_000 {
            let (rows, cols) = (1 + below(8), 1 + below(8));
            let (walls, gates) = (below(6), below(4));
            let rooms: Vec<Vec<i32>> = (0..rows)
                .map(|_| {
                    (0..cols)
                        .map(|_| match below(10) {
                            x if x < walls => -1,
                            x if x < walls + gates => 0,
                            _ => E,
                        })
                        .collect()
                })
                .collect();
            check(&rooms, &slow(&rooms));
        }
    }

    #[test]
    fn corridor_agrees() {
        for n in [1, 2, 3, 5, 8, 13, 30] {
            let rooms = corridor(n);
            check(&rooms, &slow(&rooms));
        }
    }

    /// Najveća tabela: jedna vrata u uglu, i cela tabela od vrata.
    #[test]
    fn largest() {
        let mut rooms = vec![vec![E; 250]; 250];
        rooms[0][0] = 0;
        let expected: Vec<Vec<i32>> = (0..250).map(|r| (r..r + 250).collect()).collect();
        // from_rooms je ovde prespor za proveru bez optimizacije
        for (name, solve) in &SOLUTIONS[1..] {
            let mut copy = rooms.clone();
            solve(&mut copy);
            assert_eq!(copy, expected, "{name}");
        }
        check(&vec![vec![0; 250]; 250], &vec![vec![0; 250]; 250]);

        let mut one = corridor(250);
        let mut two = one.clone();
        all_gates::walls_and_gates(&mut one);
        sweeps::walls_and_gates(&mut two);
        assert_eq!(one, two);
    }
}
