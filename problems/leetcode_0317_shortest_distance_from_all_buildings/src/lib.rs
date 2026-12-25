//! LeetCode 317: Shortest Distance from All Buildings.
//! https://leetcode.com/problems/shortest-distance-from-all-buildings/
//!
//! Tabela m × n (do 50 × 50) ima prazna polja (0), zgrade (1) i prepreke (2).
//! Nađi prazno polje sa kog je zbir najkraćih puteva do svih zgrada najmanji
//! i vrati taj zbir, ili -1. Ide se samo kroz prazna polja, u četiri smera.
//! Bar jedna zgrada postoji.

pub mod from_buildings;
pub mod from_land;
pub mod lower_bound;

pub type Solver = fn(Vec<Vec<i32>>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("from_land", from_land::shortest_distance),
    ("from_buildings", from_buildings::shortest_distance),
    ("lower_bound", lower_bound::shortest_distance),
];

/// Hodnici u redovima 0, 3, 6…, spojeni kolonom 0; sve ostalo su zgrade, a
/// svaka dodiruje hodnik. Zgrada je oko dve trećine, a odgovor postoji.
pub fn streets(n: usize) -> Vec<Vec<i32>> {
    let cell = |r: usize, c: usize| i32::from(c > 0 && !r.is_multiple_of(3));
    (0..n)
        .map(|r| (0..n).map(|c| cell(r, c)).collect())
        .collect()
}

/// Zgrade su u dva ugla, a između njih dva zida: prolaz je na prvom desno, a
/// na drugom levo. Svaki put zato pređe celu širinu triput, a zbir pravih
/// rastojanja o tome ne zna ništa i jednak je za sva polja.
pub fn detour(n: usize) -> Vec<Vec<i32>> {
    let mut grid = vec![vec![0; n]; n];
    grid[0][0] = 1;
    grid[n - 1][n - 1] = 1;
    grid[n / 2 - 1][..n - 1].fill(2);
    grid[n / 2 + 1][1..].fill(2);
    grid
}

#[cfg(test)]
mod tests {
    use super::*;

    fn check(grid: &[Vec<i32>], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(grid.to_vec()), expected, "{name}: {grid:?}");
        }
    }

    /// Prost oblik: za svaku zgradu se udaljenosti popravljaju dok se menja
    /// išta. Bez reda čekanja i bez ijednog dela rešenja.
    fn slow(grid: &[Vec<i32>]) -> i32 {
        const FAR: i32 = 1_000_000;
        let (rows, cols) = (grid.len() as i32, grid[0].len() as i32);
        let mut total = vec![vec![0; cols as usize]; rows as usize];
        for br in 0..rows {
            for bc in 0..cols {
                if grid[br as usize][bc as usize] != 1 {
                    continue;
                }
                let mut far = vec![vec![FAR; cols as usize]; rows as usize];
                let mut changed = true;
                while changed {
                    changed = false;
                    for r in 0..rows {
                        for c in 0..cols {
                            if grid[r as usize][c as usize] != 0 {
                                continue;
                            }
                            for (y, x) in [(r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)] {
                                if y < 0 || x < 0 || y == rows || x == cols {
                                    continue;
                                }
                                let via = match grid[y as usize][x as usize] {
                                    0 => far[y as usize][x as usize],
                                    1 if (y, x) == (br, bc) => 0,
                                    _ => FAR,
                                };
                                if via + 1 < far[r as usize][c as usize] {
                                    far[r as usize][c as usize] = via + 1;
                                    changed = true;
                                }
                            }
                        }
                    }
                }
                for (sums, far) in total.iter_mut().zip(&far) {
                    for (sum, &far) in sums.iter_mut().zip(far) {
                        *sum += far;
                    }
                }
            }
        }
        let land = (0..rows as usize).flat_map(|r| (0..cols as usize).map(move |c| (r, c)));
        let best = land
            .filter(|&(r, c)| grid[r][c] == 0)
            .map(|(r, c)| total[r][c])
            .min();
        best.filter(|&sum| sum < FAR).unwrap_or(-1)
    }

    #[test]
    fn leetcode_examples() {
        check(
            &[
                vec![1, 0, 2, 0, 1],
                vec![0, 0, 0, 0, 0],
                vec![0, 0, 1, 0, 0],
            ],
            7,
        );
        check(&[vec![1, 0]], 1);
        check(&[vec![1]], -1);
    }

    #[test]
    fn edges() {
        // Nema praznog polja, ili zgrada ne dodiruje nijedno.
        check(&[vec![1, 1], vec![2, 1]], -1);
        check(&[vec![1, 2, 0], vec![2, 2, 1]], -1);
        check(&[vec![1, 1, 1, 0]], -1);
        // Kroz zgradu se ne prolazi: levo i desno polje nisu povezani.
        check(&[vec![1, 0, 1, 0, 1]], -1);
        check(&[vec![0, 1, 0]], 1);
        // Zgrada između dva dela: jedan deo vidi samo nju, drugi sve.
        check(&[vec![0, 1, 0, 1]], 2);
        // Zaobilazak: pravo rastojanje bi dalo manje.
        check(&[vec![1, 2, 1], vec![0, 2, 0], vec![0, 0, 0]], 6);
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
        let mut none = 0;
        for _ in 0..4_000 {
            let (rows, cols) = (1 + below(9), 1 + below(9));
            let (homes, blocks) = (1 + below(5), below(4));
            let mut grid: Vec<Vec<i32>> = (0..rows)
                .map(|_| {
                    (0..cols)
                        .map(|_| match below(12) {
                            x if x < homes => 1,
                            x if x < homes + blocks => 2,
                            _ => 0,
                        })
                        .collect()
                })
                .collect();
            grid[below(rows) as usize][below(cols) as usize] = 1;
            let expected = slow(&grid);
            none += u32::from(expected == -1);
            check(&grid, expected);
        }
        // Oba ishoda moraju da budu dobro zastupljena.
        assert!((400..3_600).contains(&none), "bez odgovora: {none}");
    }

    #[test]
    fn many_buildings() {
        for n in [5, 9, 12, 15] {
            check(&streets(n), slow(&streets(n)));
            check(&detour(n), slow(&detour(n)));
        }
        for homes in [5, 64, 129] {
            let mut grid = vec![vec![1; homes], vec![0; homes]];
            check(&grid, slow(&grid));
            // Poslednja zgrada odsečena: odgovora nema.
            grid[1][homes - 1] = 2;
            grid[0][homes - 2] = 2;
            check(&grid, -1);
        }
    }

    /// Najveća tabela. Najsporije rešenje je i ovde dovoljno brzo.
    #[test]
    fn largest() {
        let mut grid = vec![vec![0; 50]; 50];
        grid[0][0] = 1;
        check(&grid, 1);
        for (r, c) in [(0, 49), (49, 0), (49, 49)] {
            grid[r][c] = 1;
        }
        check(&grid, 196);
        for grid in [streets(50), detour(50)] {
            let expected = from_buildings::shortest_distance(grid.clone());
            assert!(expected > 0);
            check(&grid, expected);
        }
    }
}
