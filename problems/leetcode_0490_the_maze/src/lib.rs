//! LeetCode 490: The Maze (premium).
//! https://leetcode.com/problems/the-maze/
//!
//! Kuglica u lavirintu m × n (do 100 × 100; 0 je prazno, 1 je zid) kotrlja
//! se gore, dole, levo ili desno i staje tek pred zidom. Tada bira nov
//! smer. Može li da se zaustavi baš na odredištu? Ivica je zid, a polazak
//! i odredište su dva različita prazna polja.

pub mod marked_rolls;
pub mod ready_stops;
pub mod stops_in_breadth;
pub mod stops_in_depth;

pub type Maze = Vec<Vec<i32>>;
pub type Solver = fn(Maze, Vec<i32>, Vec<i32>) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("stops_in_depth", stops_in_depth::has_path),
    ("stops_in_breadth", stops_in_breadth::has_path),
    ("ready_stops", ready_stops::Solution::has_path),
    ("marked_rolls", marked_rolls::has_path),
];

/// Lavirint sa mnogo zaustavljanja i dugačkim kotrljanjima. Čini ga niz
/// traka širokih pet polja. U svakoj je levo hodnik kroz celu visinu, a
/// pored njega stepenice koje na svaka četiri reda izbace kuglicu u njega.
/// Iz (0, 0) se obiđu sve trake. Polje (1, 0) se samo prelazi.
pub fn comb(n: usize) -> Maze {
    // Radi za n = 4k + 3; ostali redovi na dnu su zid.
    let rows = n - (n + 1) % 4;
    let kinds = [b"00001", b"01101", b"01001", b"01011"];
    let mut maze = vec![vec![1; n]; n];
    for (r, row) in maze.iter_mut().enumerate().take(rows) {
        for (c, cell) in row.iter_mut().enumerate().take(n - n % 5) {
            let last = r + 1 == rows && c % 5 == 4 && c + 1 < n - n % 5;
            // Na dnu je prolaz u sledeću traku.
            *cell = i32::from(kinds[r % 4][c % 5] == b'1' && !last);
        }
    }
    maze
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;

    const WAYS: [(i32, i32); 4] = [(-1, 0), (0, 1), (1, 0), (0, -1)];

    /// Doslovno po tekstu: gde kuglica staje i koliko polja pređe.
    fn roll(maze: &[Vec<i32>], from: (i32, i32), way: (i32, i32)) -> ((i32, i32), usize) {
        let free = |r: i32, c: i32| {
            let inside = r >= 0 && c >= 0 && r < maze.len() as i32 && c < maze[0].len() as i32;
            inside && maze[r as usize][c as usize] == 0
        };
        let (mut r, mut c, mut length) = (from.0, from.1, 0);
        while free(r + way.0, c + way.1) {
            (r, c, length) = (r + way.0, c + way.1, length + 1);
        }
        ((r, c), length)
    }

    /// Prost oblik: spisak mesta raste dok ima šta da se doda. Vraća mesta
    /// zaustavljanja i ukupnu dužinu svih kotrljanja sa njih.
    fn all_stops(maze: &[Vec<i32>], start: (i32, i32)) -> (HashSet<(i32, i32)>, usize) {
        let (mut standing, mut stops) = (vec![start], HashSet::new());
        let (mut total, mut done) = (0, 0);
        while let Some(&from) = standing.get(done) {
            done += 1;
            for way in WAYS {
                let (stop, length) = roll(maze, from, way);
                total += length;
                if stops.insert(stop) && stop != start {
                    standing.push(stop);
                }
            }
        }
        (stops, total)
    }

    fn check(maze: &[Vec<i32>], start: (i32, i32), goal: (i32, i32), expected: bool) {
        for (name, solve) in SOLUTIONS {
            let got = solve(maze.to_vec(), vec![start.0, start.1], vec![goal.0, goal.1]);
            assert_eq!(got, expected, "{name}: {maze:?} {start:?} {goal:?}");
        }
    }

    fn leetcode_maze() -> Maze {
        vec![
            vec![0, 0, 1, 0, 0],
            vec![0, 0, 0, 0, 0],
            vec![0, 0, 0, 1, 0],
            vec![1, 1, 0, 1, 1],
            vec![0, 0, 0, 0, 0],
        ]
    }

    #[test]
    fn leetcode_examples() {
        check(&leetcode_maze(), (0, 4), (4, 4), true);
        // Kuglica pređe preko (3, 2), ali tu ne može da stane.
        check(&leetcode_maze(), (0, 4), (3, 2), false);
        let maze = vec![
            vec![0, 0, 0, 0, 0],
            vec![1, 1, 0, 0, 1],
            vec![0, 0, 0, 0, 0],
            vec![0, 1, 0, 0, 1],
            vec![0, 1, 0, 0, 0],
        ];
        check(&maze, (4, 3), (0, 1), false);
    }

    #[test]
    fn edges() {
        check(&[vec![0, 0]], (0, 0), (0, 1), true);
        check(&[vec![0, 0, 0]], (0, 0), (0, 1), false);
        check(&[vec![0], vec![0], vec![0]], (1, 0), (2, 0), true);
        // Zid između: do cilja se ne stiže nikako.
        check(&[vec![0, 1, 0]], (0, 0), (0, 2), false);
        // Prazna soba: staje se samo u uglovima i na ivici.
        let open = vec![vec![0; 5]; 5];
        check(&open, (2, 2), (0, 0), true);
        check(&open, (2, 2), (0, 2), true);
        check(&open, (2, 2), (1, 1), false);
        check(&open, (0, 0), (0, 2), false);
    }

    /// Svako odredište, sa slučajnog polaska, u 1.500 slučajnih lavirinata.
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
        for _ in 0..1_500 {
            let (rows, cols, walls) = (1 + below(8), 1 + below(8), below(50));
            let mut maze: Maze = (0..rows)
                .map(|_| (0..cols).map(|_| i32::from(below(100) < walls)).collect())
                .collect();
            let start = (below(rows), below(cols));
            maze[start.0][start.1] = 0;
            let start = (start.0 as i32, start.1 as i32);
            let (stops, _) = all_stops(&maze, start);
            let ready = ready_stops::Stops::new(&maze);
            for (r, row) in (0..).zip(&maze) {
                for (c, _) in (0..).zip(row).filter(|(_, cell)| **cell == 0) {
                    if (r, c) == start {
                        continue;
                    }
                    let expected = stops.contains(&(r, c));
                    *(if expected { &mut yes } else { &mut no }) += 1;
                    check(&maze, start, (r, c), expected);
                    // Ista priprema za sva pitanja.
                    assert_eq!(ready.has_path(&[start.0, start.1], &[r, c]), expected);
                }
            }
        }
        assert!(yes > 5_000 && no > 5_000, "{yes} {no}");
    }

    /// Dokaz sa stranice da je granica m · n · (m + n) dostignuta: zbir
    /// dužina raste kao n³, a oznake smera ga drže ispod 4 · n².
    #[test]
    fn comb_needs_cubic_rolling() {
        let mut before = 0;
        for n in [100, 200, 400] {
            let maze = comb(n);
            let free = maze.iter().flatten().filter(|&&cell| cell == 0).count();
            let (stops, total) = all_stops(&maze, (0, 0));
            // Tačno četvrtina svih polja su mesta zaustavljanja.
            assert_eq!(stops.len() * 4, n * n);
            assert!(total * 20 > n * n * n, "{n}: {total}");
            // Dvostruka strana, bar sedam puta duže kotrljanje.
            assert!(total > 7 * before, "{n}: {total}");
            before = total;
            if n == 100 {
                assert_eq!((stops.len(), total, 4 * free), (2_500, 60_453, 21_916));
            }
        }
    }

    #[test]
    fn largest() {
        let open = vec![vec![0; 100]; 100];
        check(&open, (50, 50), (99, 99), true);
        check(&open, (50, 50), (1, 1), false);
        let maze = comb(100);
        check(&maze, (0, 0), (1, 0), false);
        // Poslednja traka, vrh hodnika.
        check(&maze, (0, 0), (0, 95), true);
        for n in [7, 23, 48, 99] {
            check(&comb(n), (0, 0), (1, 0), false);
        }
    }
}
