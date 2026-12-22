//! LeetCode 223: Rectangle Area.
//! https://leetcode.com/problems/rectangle-area/
//!
//! Dva pravougaonika sa stranama uporednim sa osama zadata su donjim levim
//! i gornjim desnim uglom. Vrati površinu koju zajedno pokrivaju.
//! Koordinate su od −10⁴ do 10⁴, a x1 <= x2 i y1 <= y2.

// Osam brojeva je potpis koji zadaje LeetCode.
#![allow(clippy::too_many_arguments)]

pub mod grid_cells;
pub mod overlap;

pub type Solver = fn(i32, i32, i32, i32, i32, i32, i32, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 2] = [
    ("overlap", overlap::compute_area),
    ("grid_cells", grid_cells::compute_area),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Oba redosleda pravougaonika moraju da daju isto.
    fn check(a: [i32; 4], b: [i32; 4], expected: i32) {
        for (name, solve) in SOLUTIONS {
            for (p, q) in [(a, b), (b, a)] {
                let found = solve(p[0], p[1], p[2], p[3], q[0], q[1], q[2], q[3]);
                assert_eq!(found, expected, "{name}: {p:?} {q:?}");
            }
        }
    }

    #[test]
    fn leetcode_examples() {
        check([-3, 0, 3, 4], [0, -1, 9, 2], 45);
        check([-2, -2, 2, 2], [-2, -2, 2, 2], 16);
    }

    #[test]
    fn positions() {
        let a = [0, 0, 4, 4];
        check(a, [1, 1, 3, 3], 16); // jedan u drugom
        check(a, [4, 0, 6, 4], 24); // zajednička ivica
        check(a, [4, 4, 6, 6], 20); // zajednički ugao
        check(a, [6, 1, 8, 3], 20); // razdvojeni samo po x
        check(a, [1, 6, 3, 8], 20); // razdvojeni samo po y
        // Razdvojeni po obe ose: proizvod dve negativne razlike je plus.
        check(a, [6, 7, 8, 9], 20);
        check([1, 0, 3, 5], [0, 2, 5, 3], 13); // krst
        check(a, [2, 2, 6, 6], 28);
    }

    #[test]
    fn zero_area() {
        check([2, 2, 2, 2], [0, 0, 4, 4], 16); // tačka u drugom
        check([1, 0, 1, 9], [0, 0, 4, 4], 16); // duž
        check([0, 0, 0, 0], [0, 0, 0, 0], 0);
    }

    #[test]
    fn largest_coordinates() {
        let m = 10_000;
        check([-m, -m, m, m], [-m, -m, m, m], 400_000_000);
        // Najveći međuzbir je dva puta po 4 · 10⁸, i staje u i32.
        check([-m, -m, m, m], [0, 0, 0, 0], 400_000_000);
        check([-m, -m, 0, m], [0, -m, m, m], 400_000_000);
        // Najveća praznina po obe ose.
        check([-m, -m, -m, -m], [m, m, m, m], 0);
    }

    /// Provera brojanjem: svaki jedinični kvadrat koji pripada bar jednom.
    #[test]
    fn random_against_counting() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut next = move || {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % 13) as i32 - 6
        };
        for _ in 0..20_000 {
            let mut one = || {
                let (x, y, u, v) = (next(), next(), next(), next());
                [x.min(u), y.min(v), x.max(u), y.max(v)]
            };
            let (a, b) = (one(), one());
            let inside = |r: [i32; 4], x, y| r[0] <= x && x < r[2] && r[1] <= y && y < r[3];
            let expected = (-6..6)
                .flat_map(|x| (-6..6).map(move |y| (x, y)))
                .filter(|&(x, y)| inside(a, x, y) || inside(b, x, y))
                .count();
            check(a, b, expected as i32);
        }
    }
}
