//! LeetCode 218: The Skyline Problem.
//! https://leetcode.com/problems/the-skyline-problem/
//!
//! Svaka zgrada je pravougaonik `[left, right, height]` koji stoji na tlu.
//! Vrati obris cele grupe gledano izdaleka: tačke `[x, height]` na kojima se
//! visina menja, sleva nadesno. Poslednja tačka ima visinu 0, a dve uzastopne
//! nikad nemaju istu. Zgrada je od 1 do 10⁴, `0 <= left < right <= 2³¹ − 1`,
//! visina je od 1 do 2³¹ − 1, i zgrade su uređene po `left`.

pub mod brute_force;
pub mod heap_sweep;
pub mod merge_halves;
pub mod ordered_set;

pub type Solution = fn(Vec<Vec<i32>>) -> Vec<Vec<i32>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("brute_force", brute_force::get_skyline),
    ("ordered_set", ordered_set::get_skyline),
    ("merge_halves", merge_halves::get_skyline),
    ("heap_sweep", heap_sweep::get_skyline),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(buildings: &[[i32; 3]], expected: &[[i32; 2]]) {
        for (name, solve) in SOLUTIONS {
            let input = buildings.iter().map(|b| b.to_vec()).collect();
            assert_eq!(solve(input), expected, "{name}: {buildings:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(
            &[
                [2, 9, 10],
                [3, 7, 15],
                [5, 12, 12],
                [15, 20, 10],
                [19, 24, 8],
            ],
            &[
                [2, 10],
                [3, 15],
                [7, 12],
                [12, 0],
                [15, 10],
                [20, 8],
                [24, 0],
            ],
        );
        check(&[[0, 2, 3], [2, 5, 3]], &[[0, 3], [5, 0]]);
    }

    #[test]
    fn edges() {
        const MAX: i32 = i32::MAX;
        check(&[[1, 2, 1]], &[[1, 1], [2, 0]]);
        check(&[[0, MAX, MAX]], &[[0, MAX], [MAX, 0]]);
        check(
            &[[0, 1, 5], [MAX - 1, MAX, 5]],
            &[[0, 5], [1, 0], [MAX - 1, 5], [MAX, 0]],
        );
        // Dodir: više, niže i iste visine.
        check(&[[0, 2, 3], [2, 5, 4]], &[[0, 3], [2, 4], [5, 0]]);
        check(&[[0, 2, 3], [2, 5, 1]], &[[0, 3], [2, 1], [5, 0]]);
        // Isti početak, u oba redosleda.
        check(&[[0, 2, 3], [0, 5, 1]], &[[0, 3], [2, 1], [5, 0]]);
        check(&[[0, 5, 1], [0, 2, 3]], &[[0, 3], [2, 1], [5, 0]]);
        // Dve potpuno iste.
        check(&[[0, 2, 3], [0, 2, 3]], &[[0, 3], [2, 0]]);
        // Ista visina sa preklapanjem; niža skrivena iza više.
        check(&[[0, 4, 3], [2, 6, 3]], &[[0, 3], [6, 0]]);
        check(&[[0, 9, 5], [2, 6, 3]], &[[0, 5], [9, 0]]);
        // Početni primer sa stranice.
        check(
            &[[2, 7, 6], [4, 8, 5], [4, 10, 10], [10, 14, 10], [13, 17, 4]],
            &[[2, 6], [4, 10], [14, 4], [17, 0]],
        );
    }

    #[test]
    fn largest_input() {
        // Piramida: svaka sledeća je uža i viša, pa su žive sve odjednom.
        let n = 10_000;
        let pyramid: Vec<[i32; 3]> = (0..n).map(|i| [i, 3 * n - i, i + 1]).collect();
        let up = (0..n).map(|i| [i, i + 1]);
        let down = (0..n).map(|i| [2 * n + 1 + i, n - 1 - i]);
        let expected: Vec<[i32; 2]> = up.chain(down).collect();
        for (name, solve) in SOLUTIONS {
            // Gruba sila bi ovde imala 200 miliona provera.
            if name != "brute_force" {
                let input = pyramid.iter().map(|b| b.to_vec()).collect();
                assert_eq!(solve(input), expected, "{name}");
            }
        }
    }

    /// Po definiciji: visina svakog jediničnog dela ose, bez ivica.
    #[test]
    fn random_against_definition() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut below = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as i32
        };
        for _ in 0..4_000 {
            let mut buildings: Vec<[i32; 3]> = (0..1 + below(10))
                .map(|_| {
                    let left = below(20);
                    [left, left + 1 + below(9), 1 + below(6)]
                })
                .collect();
            buildings.sort_by_key(|b| b[0]);
            let mut ground = [0; 31];
            for &[left, right, height] in &buildings {
                for cell in &mut ground[left as usize..right as usize] {
                    *cell = height.max(*cell);
                }
            }
            let mut expected = Vec::new();
            let mut before = 0;
            for (x, &height) in ground.iter().enumerate() {
                if height != before {
                    expected.push([x as i32, height]);
                    before = height;
                }
            }
            check(&buildings, &expected);
        }
    }
}
