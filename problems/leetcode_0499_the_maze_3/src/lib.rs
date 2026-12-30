//! LeetCode 499: The Maze III (premium).
//! https://leetcode.com/problems/the-maze-iii/
//!
//! Kuglica u lavirintu m × n (do 100 × 100; 0 je prazno, 1 je zid) kotrlja
//! se dok ne udari u zid, ali u rupu upadne i usput. Traži se zapis guranja
//! (d, l, r, u) kojim do rupe pređe najmanje polja, a među jednakima onaj
//! koji je prvi po abecedi. Kad puta nema, odgovor je „impossible“.

pub mod depth_best_pair;
pub mod heap_with_path;
pub mod letters_from_hole;
pub mod one_cell_at_a_time;

pub type Maze = Vec<Vec<i32>>;
pub type Solver = fn(Maze, Vec<i32>, Vec<i32>) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("depth_best_pair", depth_best_pair::find_shortest_way),
    ("heap_with_path", heap_with_path::find_shortest_way),
    ("letters_from_hole", letters_from_hole::find_shortest_way),
    ("one_cell_at_a_time", one_cell_at_a_time::find_shortest_way),
];

/// Trake širine pet: hodnik kroz celu visinu i stepenice pored njega. Mnogo
/// mesta zaustavljanja i dugačka kotrljanja, isto kao `comb` u zadatku 490.
pub fn comb(n: usize) -> Maze {
    let rows = n - (n + 1) % 4;
    let kinds = [b"00001", b"01101", b"01001", b"01011"];
    let mut maze = vec![vec![1; n]; n];
    for (r, row) in maze.iter_mut().enumerate().take(rows) {
        for (c, cell) in row.iter_mut().enumerate().take(n - n % 5) {
            // Na dnu je prolaz u sledeću traku.
            let last = r + 1 == rows && c % 5 == 4 && c + 1 < n - n % 5;
            *cell = i32::from(kinds[r % 4][c % 5] == b'1' && !last);
        }
    }
    maze
}

/// Jedan jedini hodnik koji vijuga kroz celu tabelu i skreće posle svaka dva
/// polja: zapis ima oko n² / 4 slova. Vraća lavirint, polazak i rupu.
pub fn zigzag(n: usize) -> (Maze, Vec<i32>, Vec<i32>) {
    let mut maze = vec![vec![1; n]; n];
    // Poslednja kolona hodnika je deljiva sa 4; traka ima 3 reda i zid.
    let (last, bands) = ((n - 1) / 4 * 4, (n + 1) / 4);
    for band in 0..bands {
        let top = band * 4;
        for offset in 0..=last {
            // Neparne trake idu zdesna nalevo.
            let c = if band % 2 == 0 { offset } else { last - offset };
            match offset % 4 {
                1 => maze[top + 2][c] = 0,
                3 => maze[top][c] = 0,
                _ => (top..top + 3).for_each(|r| maze[r][c] = 0),
            }
        }
        if band + 1 < bands {
            maze[top + 3][if band % 2 == 0 { last } else { 0 }] = 0;
        }
    }
    let end = if bands % 2 == 1 { last } else { 0 };
    (maze, vec![0, 0], vec![bands as i32 * 4 - 2, end as i32])
}

#[cfg(test)]
mod tests {
    use super::*;

    const WAYS: [(i32, i32, char); 4] = [(1, 0, 'd'), (0, -1, 'l'), (0, 1, 'r'), (-1, 0, 'u')];
    type Place = (i32, i32);

    /// Doslovno po tekstu: gde kuglica staje i koliko polja pređe.
    fn roll(maze: &[Vec<i32>], hole: Place, from: Place, way: Place) -> (Place, u32) {
        let free = |r: i32, c: i32| {
            let inside = r >= 0 && c >= 0 && r < maze.len() as i32 && c < maze[0].len() as i32;
            inside && maze[r as usize][c as usize] == 0
        };
        let (mut r, mut c, mut length) = (from.0, from.1, 0);
        while (r, c) != hole && free(r + way.0, c + way.1) {
            (r, c, length) = (r + way.0, c + way.1, length + 1);
        }
        ((r, c), length)
    }

    /// Prost oblik: svi nizovi guranja bez ponovljenog mesta. Ništa se ne
    /// pretpostavlja o tome koji delimičan put sme da se odbaci.
    fn all_paths(
        maze: &[Vec<i32>],
        hole: Place,
        visited: &mut Vec<Place>,
        now: &mut (u32, String),
        best: &mut Option<(u32, String)>,
    ) {
        let from = *visited.last().unwrap();
        if from == hole {
            if best.as_ref().is_none_or(|old| *now < *old) {
                *best = Some(now.clone());
            }
            return;
        }
        for (r, c, letter) in WAYS {
            let (stop, length) = roll(maze, hole, from, (r, c));
            if visited.contains(&stop) {
                continue;
            }
            visited.push(stop);
            now.0 += length;
            now.1.push(letter);
            all_paths(maze, hole, visited, now, best);
            now.1.pop();
            now.0 -= length;
            visited.pop();
        }
    }

    fn brute(maze: &[Vec<i32>], ball: Place, hole: Place) -> String {
        let mut best = None;
        all_paths(
            maze,
            hole,
            &mut vec![ball],
            &mut (0, String::new()),
            &mut best,
        );
        best.map_or("impossible".to_string(), |b| b.1)
    }

    /// U dubinu po abecedi, a pamti se samo dužina. Zapisi se ne porede.
    fn depth_by_length(maze: &[Vec<i32>], ball: Place, hole: Place) -> String {
        depth_counted(maze, ball, hole).0
    }

    /// Isto, uz broj obrađenih i broj različitih mesta.
    fn depth_counted(maze: &[Vec<i32>], ball: Place, hole: Place) -> (String, usize, usize) {
        let (mut handled, mut places) = (0, 0);
        let mut shortest = vec![vec![u32::MAX; maze[0].len()]; maze.len()];
        let mut answer = "impossible".to_string();
        let mut stack = vec![(ball, 0, String::new())];
        while let Some((from, length, path)) = stack.pop() {
            let old = &mut shortest[from.0 as usize][from.1 as usize];
            if *old <= length {
                continue;
            }
            places += usize::from(*old == u32::MAX);
            handled += 1;
            *old = length;
            if from == hole {
                answer = path;
                continue;
            }
            for (r, c, letter) in WAYS.into_iter().rev() {
                let (stop, more) = roll(maze, hole, from, (r, c));
                if more > 0 {
                    stack.push((stop, length + more, format!("{path}{letter}")));
                }
            }
        }
        (answer, handled, places)
    }

    fn check(maze: &[Vec<i32>], ball: Place, hole: Place, expected: &str) {
        for (name, solve) in SOLUTIONS {
            let got = solve(maze.to_vec(), vec![ball.0, ball.1], vec![hole.0, hole.1]);
            assert_eq!(got, expected, "{name}: {maze:?} {ball:?} {hole:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        let maze = vec![
            vec![0, 0, 0, 0, 0],
            vec![1, 1, 0, 0, 1],
            vec![0, 0, 0, 0, 0],
            vec![0, 1, 0, 0, 1],
            vec![0, 1, 0, 0, 0],
        ];
        // I „ul“ prelazi šest polja, ali je „lul“ pre njega po abecedi.
        check(&maze, (4, 3), (0, 1), "lul");
        check(&maze, (4, 3), (3, 0), "impossible");
        let maze = vec![
            vec![0, 0, 0, 0, 0, 0, 0],
            vec![0, 0, 1, 0, 0, 1, 0],
            vec![0, 0, 0, 0, 1, 0, 0],
            vec![0, 0, 0, 0, 0, 0, 1],
        ];
        check(&maze, (0, 4), (3, 5), "dldr");
    }

    #[test]
    fn edges() {
        check(&[vec![0, 0]], (0, 0), (0, 1), "r");
        check(&[vec![0], vec![0]], (1, 0), (0, 0), "u");
        // Rupa usred hodnika: upadne se i usput.
        check(&[vec![0; 9]], (0, 0), (0, 4), "r");
        check(&[vec![0; 9]], (0, 8), (0, 4), "l");
        check(&[vec![0, 1, 0]], (0, 0), (0, 2), "impossible");
        // Prazna soba: polazak pored rupe, i rupa koju niko ne preseca.
        let open = vec![vec![0; 5]; 5];
        check(&open, (2, 2), (2, 3), "r");
        check(&open, (2, 2), (1, 1), "impossible");
        // „dr“ i „rd“ su jednako dugi.
        check(&open, (2, 2), (4, 4), "dr");
    }

    /// Svaki lavirint ove veličine, svaki polazak i svaka rupa.
    fn exhaustive(rows: usize, cols: usize) -> usize {
        let cells = rows * cols;
        let mut count = 0;
        for walls in 0..1_u32 << cells {
            let maze: Maze = (0..rows)
                .map(|r| {
                    (0..cols)
                        .map(|c| (walls >> (r * cols + c) & 1) as i32)
                        .collect()
                })
                .collect();
            let free = (0..cells).filter(|i| walls >> i & 1 == 0);
            let at = |i: usize| ((i / cols) as i32, (i % cols) as i32);
            for ball in free.clone() {
                for hole in free.clone().filter(|&hole| hole != ball) {
                    let expected = brute(&maze, at(ball), at(hole));
                    check(&maze, at(ball), at(hole), &expected);
                    assert_eq!(depth_by_length(&maze, at(ball), at(hole)), expected);
                    count += 1;
                }
            }
        }
        count
    }

    #[test]
    fn every_small_maze() {
        // k polja ima k · (k − 1) · 2^(k − 2) pitanja.
        assert_eq!(exhaustive(3, 3), 9_216);
        assert_eq!(exhaustive(1, 9), 9_216);
        assert_eq!(exhaustive(2, 5), 23_040);
        assert_eq!(exhaustive(3, 4), 135_168);
        assert_eq!(exhaustive(4, 3), 135_168);
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        let (mut yes, mut no) = (0, 0);
        for round in 0..6_000 {
            // Prvih 4.000 prema svim putevima, ostali veći, među sobom.
            let small = round < 4_000;
            let most = if small { 6 } else { 25 };
            let (rows, cols, walls) = (1 + below(most), 2 + below(most), 10 + below(40));
            let mut maze: Maze = (0..rows)
                .map(|_| (0..cols).map(|_| i32::from(below(100) < walls)).collect())
                .collect();
            let ball = (below(rows), below(cols));
            let mut hole = ball;
            while hole == ball {
                hole = (below(rows), below(cols));
            }
            maze[ball.0][ball.1] = 0;
            maze[hole.0][hole.1] = 0;
            let (ball, hole) = (
                (ball.0 as i32, ball.1 as i32),
                (hole.0 as i32, hole.1 as i32),
            );
            let expected = if small {
                brute(&maze, ball, hole)
            } else {
                depth_by_length(&maze, ball, hole)
            };
            *(if expected == "impossible" {
                &mut no
            } else {
                &mut yes
            }) += 1;
            check(&maze, ball, hole, &expected);
        }
        assert!(yes > 1_500 && no > 1_500, "{yes} {no}");
    }

    #[test]
    fn largest() {
        let open = vec![vec![0; 100]; 100];
        check(&open, (50, 50), (99, 99), "dr");
        check(&open, (50, 50), (1, 1), "impossible");
        for n in [10, 23, 100] {
            let maze = comb(n);
            let hole = (0, (n - n % 5 - 5) as i32);
            let expected = depth_by_length(&maze, (0, 0), hole);
            assert_ne!(expected, "impossible");
            check(&maze, (0, 0), hole, &expected);
        }
    }

    /// Brojevi sa stranice: u dubinu se ista mesta obrađuju iznova.
    #[test]
    fn depth_repeats_places() {
        for (n, handled, places) in [(10, 21, 12), (30, 5322, 177), (60, 126557, 827)] {
            let got = depth_counted(&comb(n), (0, 0), (0, n as i32 - 5));
            println!("{n} {} {}", got.1, got.2);
            assert_eq!((got.1, got.2), (handled, places));
        }
    }

    /// Broj sa stranice: zapis od 2.401 slova u lavirintu 100 × 100.
    #[test]
    fn zigzag_has_a_long_path() {
        for (n, letters) in [(10, 17), (30, 197), (100, 2_401), (200, 9_801)] {
            let (maze, ball, hole) = zigzag(n);
            let (ball, hole) = ((ball[0], ball[1]), (hole[0], hole[1]));
            let expected = depth_by_length(&maze, ball, hole);
            check(&maze, ball, hole, &expected);
            assert_eq!(expected.len(), letters);
        }
    }
}
