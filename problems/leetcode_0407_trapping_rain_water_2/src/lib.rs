//! LeetCode 407: Trapping Rain Water II.
//! https://leetcode.com/problems/trapping-rain-water-ii/
//!
//! Tabela daje visinu tla na svakom polju. Posle kiše voda ostaje samo
//! tamo odakle ne može da oteče preko ivice; izračunaj koliko je ima.
//! Tabela je od 1 x 1 do 200 x 200, a visine od 0 do 20.000.

pub mod buckets;
pub mod heap;
pub mod heap_and_stack;
pub mod repeat_passes;

pub type Solution = fn(Vec<Vec<i32>>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("repeat_passes", repeat_passes::trap_rain_water),
    ("heap", heap::trap_rain_water),
    ("heap_and_stack", heap_and_stack::trap_rain_water),
    ("buckets", buckets::trap_rain_water),
];

/// Spirala: hodnik visine 0 od ivice do sredine, između zidova visine
/// `wall`. Voda iz sredine otiče samo kroz ceo hodnik.
pub fn spiral(n: usize, wall: i32) -> Vec<Vec<i32>> {
    let mut map = vec![vec![wall; n]; n];
    let free = |map: &[Vec<i32>], r: i32, c: i32| {
        let side = n as i32;
        // van tabele je kao hodnik: ivica se ne probija drugi put
        (0..side).contains(&r) && (0..side).contains(&c) && map[r as usize][c as usize] != 0
    };
    let (mut r, mut c, mut dr, mut dc) = (1_i32, 0_i32, 0_i32, 1_i32);
    if n < 3 {
        return map;
    }
    map[1][0] = 0;
    loop {
        // napred se sme ako iza sledećeg polja ostaje zid
        let ahead = |map: &[Vec<i32>], dr, dc| {
            free(map, r + dr, c + dc) && free(map, r + 2 * dr, c + 2 * dc)
        };
        if !ahead(&map, dr, dc) {
            (dr, dc) = (dc, -dr);
            if !ahead(&map, dr, dc) {
                return map;
            }
        }
        r += dr;
        c += dc;
        map[r as usize][c as usize] = 0;
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Uzor po definiciji: nivo polja je najmanja visina L sa koje se do
    /// ivice stiže samo preko polja koja nisu viša od L.
    fn expected(map: &[Vec<i32>]) -> i32 {
        let (rows, cols) = (map.len(), map[0].len());
        let mut levels: Vec<i32> = map.iter().flatten().copied().collect();
        levels.sort_unstable();
        levels.dedup();
        let escapes = |r: usize, c: usize, level: i32| {
            let mut seen = vec![vec![false; cols]; rows];
            let mut stack = vec![(r, c)];
            while let Some((r, c)) = stack.pop() {
                if std::mem::replace(&mut seen[r][c], true) || map[r][c] > level {
                    continue;
                }
                if r == 0 || c == 0 || r == rows - 1 || c == cols - 1 {
                    return true;
                }
                stack.extend([(r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)]);
            }
            false
        };
        let mut water = 0;
        for (r, row) in map.iter().enumerate() {
            for (c, height) in row.iter().enumerate() {
                let level = levels.iter().find(|l| escapes(r, c, **l)).unwrap();
                water += level - height;
            }
        }
        water
    }

    fn check(map: &[Vec<i32>], answer: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(map.to_vec()), answer, "{name}: {map:?}");
        }
    }

    fn rows<const C: usize>(map: &[[i32; C]]) -> Vec<Vec<i32>> {
        map.iter().map(|r| r.to_vec()).collect()
    }

    #[test]
    fn leetcode_examples() {
        check(
            &rows(&[[1, 4, 3, 1, 3, 2], [3, 2, 1, 3, 2, 4], [2, 3, 3, 2, 3, 1]]),
            4,
        );
        check(
            &rows(&[
                [3, 3, 3, 3, 3],
                [3, 2, 2, 2, 3],
                [3, 2, 1, 2, 3],
                [3, 2, 2, 2, 3],
                [3, 3, 3, 3, 3],
            ]),
            10,
        );
    }

    /// Uža od tri nema unutrašnjost, pa ni vodu.
    #[test]
    fn narrow() {
        check(&rows(&[[5]]), 0);
        check(&rows(&[[5, 0, 5]]), 0);
        check(&rows(&[[5], [0], [5]]), 0);
        check(&rows(&[[5, 5], [0, 0], [5, 5]]), 0);
        check(&rows(&[[5, 0, 5], [5, 0, 5]]), 0);
    }

    #[test]
    fn small_shapes() {
        check(&rows(&[[9, 9, 9], [9, 0, 9], [9, 9, 9]]), 9);
        // ugao ne zadržava ništa: preko njega se ne teče
        check(&rows(&[[0, 9, 0], [9, 0, 9], [0, 9, 0]]), 9);
        // ostrvo više od vode
        let ring = [
            [5, 5, 5, 5, 5],
            [5, 1, 1, 1, 5],
            [5, 1, 9, 1, 5],
            [5, 1, 1, 1, 4],
            [5, 5, 5, 5, 5],
        ];
        check(&rows(&ring), 24);
        check(&vec![vec![20_000; 7]; 6], 0);
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        };
        for _ in 0..6_000 {
            let (m, n) = (1 + below(7), 1 + below(7));
            let top = [2, 4, 10, 20_001][below(4)];
            let map: Vec<Vec<i32>> = (0..m)
                .map(|_| (0..n).map(|_| below(top) as i32).collect())
                .collect();
            check(&map, expected(&map));
        }
    }

    #[test]
    fn spirals() {
        for n in 1..=12 {
            let map = spiral(n, 7);
            check(&map, expected(&map));
        }
    }

    /// Najveća tabela. Bazen: cela unutrašnjost pod vodom do vrha ivice.
    #[test]
    fn largest() {
        let mut bowl = vec![vec![0; 200]; 200];
        for (r, row) in bowl.iter_mut().enumerate() {
            for (c, h) in row.iter_mut().enumerate() {
                if r == 0 || c == 0 || r == 199 || c == 199 {
                    *h = 20_000;
                }
            }
        }
        check(&bowl, 198 * 198 * 20_000);
        // hodnik je otvoren na ivici, pa iz njega sve oteče
        check(&spiral(200, 20_000), 0);

        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut height = || {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % 20_001) as i32
        };
        let map: Vec<Vec<i32>> = (0..200)
            .map(|_| (0..200).map(|_| height()).collect())
            .collect();
        let answer = heap::trap_rain_water(map.clone());
        assert!(answer > 0);
        check(&map, answer);
    }
}
