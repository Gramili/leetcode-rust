//! LeetCode 305: Number of Islands II.
//! https://leetcode.com/problems/number-of-islands-ii/
//!
//! Mreža m × n je na početku sva voda. Polja iz spiska jedno po jedno
//! postaju kopno; isto polje sme da se ponovi. Posle svakog vrati koliko je
//! ostrva, povezanih gore, dole, levo i desno. m, n, m · n i dužina spiska
//! su od 1 do 10^4.

pub mod recount;
pub mod relabel;
pub mod union_find;

pub type Solver = fn(i32, i32, Vec<Vec<i32>>) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("recount", recount::num_islands2),
    ("relabel", relabel::num_islands2),
    ("union_find", union_find::num_islands2),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(m: usize, n: usize, positions: &[(usize, usize)], expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(run(solve, m, n, positions), expected, "{name}: {m} × {n}");
        }
    }

    fn run(solve: Solver, m: usize, n: usize, positions: &[(usize, usize)]) -> Vec<i32> {
        let positions = positions.iter().map(|&(r, c)| vec![r as i32, c as i32]);
        solve(m as i32, n as i32, positions.collect())
    }

    /// Bez ijednog od tri rešenja: manja oznaka se širi kroz mrežu dok se
    /// išta menja, pa se prebroje različite oznake.
    fn reference(m: usize, n: usize, positions: &[(usize, usize)]) -> Vec<i32> {
        let count = |k: usize| {
            let land = &positions[..=k];
            let mut label: Vec<Vec<usize>> = (0..m)
                .map(|r| (0..n).map(|c| r * n + c).collect())
                .collect();
            loop {
                let mut changed = false;
                for &(r, c) in land {
                    for &(a, b) in land {
                        if r.abs_diff(a) + c.abs_diff(b) == 1 && label[a][b] < label[r][c] {
                            label[r][c] = label[a][b];
                            changed = true;
                        }
                    }
                }
                if !changed {
                    break;
                }
            }
            let mut names: Vec<usize> = land.iter().map(|&(r, c)| label[r][c]).collect();
            names.sort_unstable();
            names.dedup();
            names.len() as i32
        };
        (0..positions.len()).map(count).collect()
    }

    #[test]
    fn leetcode_examples() {
        check(3, 3, &[(0, 0), (0, 1), (1, 2), (2, 1)], &[1, 1, 2, 3]);
        check(1, 1, &[(0, 0)], &[1]);
    }

    #[test]
    fn small_and_tricky() {
        // Ponovljeno polje, i na početku i pošto je ostrvo poraslo.
        check(2, 2, &[(0, 0), (0, 0), (0, 1), (0, 0)], &[1, 1, 1, 1]);
        // Jedno polje spaja četiri ostrva odjednom.
        let cross = [(0, 1), (1, 0), (1, 2), (2, 1), (1, 1)];
        check(3, 3, &cross, &[1, 2, 3, 4, 1]);
        // Poslednje polje zatvara prsten: dva suseda istog ostrva.
        check(2, 2, &[(0, 0), (0, 1), (1, 1), (1, 0)], &[1, 1, 1, 1]);
        // Kraj reda i početak sledećeg nisu susedi.
        check(2, 3, &[(0, 2), (1, 0)], &[1, 2]);
        check(
            1,
            5,
            &[(0, 0), (0, 4), (0, 2), (0, 1), (0, 3)],
            &[1, 2, 3, 2, 1],
        );
        check(4, 1, &[(3, 0), (1, 0), (2, 0)], &[1, 2, 1]);
    }

    /// Najveća mreža, redom, šahovski i kao jedan red; ispočetka je i
    /// ovde provera, ali samo na kraćem spisku.
    #[test]
    fn largest() {
        let fast = |m, n, positions: &[(usize, usize)]| {
            let answer = run(union_find::num_islands2, m, n, positions);
            assert_eq!(answer, run(relabel::num_islands2, m, n, positions));
            answer
        };
        let rows: Vec<_> = (0..10_000).map(|i| (i / 100, i % 100)).collect();
        assert_eq!(fast(100, 100, &rows), vec![1; 10_000]);

        // Prvo sva polja jedne boje, pa druge: do 5.000 ostrva i nazad.
        let mut checker = rows.clone();
        checker.sort_by_key(|(r, c)| (r + c) % 2);
        let answer = fast(100, 100, &checker);
        assert_eq!(answer[4_999], 5_000);
        assert_eq!(answer[9_999], 1);

        let even = (0..10_000).step_by(2).chain((1..10_000).step_by(2));
        let line: Vec<_> = even.map(|c| (0, c)).collect();
        let answer = fast(1, 10_000, &line);
        assert_eq!((answer[4_999], answer[9_999]), (5_000, 1));
        let line: Vec<_> = line.into_iter().map(|(r, c)| (c, r)).collect();
        assert_eq!(fast(10_000, 1, &line), answer);

        check(100, 100, &rows[..300], &[1; 300]);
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
        for _ in 0..1_500 {
            let (m, n) = (1 + below(6), 1 + below(6));
            let k = 1 + below(m * n + 4);
            let positions: Vec<_> = (0..k).map(|_| (below(m), below(n))).collect();
            check(m, n, &positions, &reference(m, n, &positions));
        }
        // Veće mreže: brza rešenja prema brojanju ispočetka.
        for _ in 0..20 {
            let (m, n) = (10 + below(20), 10 + below(20));
            let positions: Vec<_> = (0..m * n).map(|_| (below(m), below(n))).collect();
            check(
                m,
                n,
                &positions,
                &run(recount::num_islands2, m, n, &positions),
            );
        }
    }
}
