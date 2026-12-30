//! LeetCode 391: Perfect Rectangle.
//! https://leetcode.com/problems/perfect-rectangle/
//!
//! Dati su pravougaonici `[x1, y1, x2, y2]` sa stranama uporednim sa
//! osama. Da li zajedno tačno popunjavaju jedan pravougaonik, bez rupe i
//! bez preklapanja? Ima ih od 1 do 2 · 10⁴, a koordinate su od -10⁵ do 10⁵.

pub mod corners;
pub mod every_pair;
pub mod sweep_line;

pub type Solution = fn(Vec<Vec<i32>>) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("every_pair", every_pair::is_rectangle_cover),
    ("sweep_line", sweep_line::is_rectangle_cover),
    ("corners", corners::is_rectangle_cover),
];

#[cfg(test)]
mod tests {
    use super::*;

    type Tile = [i32; 4];

    fn check(tiles: &[Tile], expected: bool) {
        for (name, solve) in SOLUTIONS {
            let input = tiles.iter().map(|r| r.to_vec()).collect();
            let shown = &tiles[..tiles.len().min(8)];
            assert_eq!(solve(input), expected, "{name}: {shown:?}");
        }
    }

    /// Po definiciji: svaki jedinični kvadrat obuhvata je pokriven jednom.
    fn by_definition(tiles: &[Tile]) -> bool {
        let edge = |k: usize| tiles.iter().map(move |r| r[k]);
        let (l, b) = (edge(0).min().unwrap(), edge(1).min().unwrap());
        let (r, t) = (edge(2).max().unwrap(), edge(3).max().unwrap());
        (l..r).all(|x| {
            (b..t).all(|y| {
                let covers = |r: &&Tile| r[0] <= x && x < r[2] && r[1] <= y && y < r[3];
                tiles.iter().filter(covers).count() == 1
            })
        })
    }

    #[test]
    fn leetcode_examples() {
        check(
            &[
                [1, 1, 3, 3],
                [3, 1, 4, 2],
                [3, 2, 4, 4],
                [1, 3, 2, 4],
                [2, 3, 3, 4],
            ],
            true,
        );
        check(
            &[[1, 1, 2, 3], [1, 3, 2, 4], [3, 1, 4, 2], [3, 2, 4, 4]],
            false,
        );
        check(
            &[[1, 1, 3, 3], [3, 1, 4, 2], [1, 3, 2, 4], [2, 2, 4, 4]],
            false,
        );
    }

    #[test]
    fn single_and_touching() {
        check(&[[0, 0, 1, 1]], true);
        check(&[[-3, -2, 5, 7]], true);
        // dodir samo uglom, i razmaknuti
        check(&[[0, 0, 1, 1], [1, 1, 2, 2]], false);
        check(&[[0, 0, 1, 1], [2, 0, 3, 1]], false);
    }

    /// Površine se slažu: preklapanje i rupa su jednako veliki.
    #[test]
    fn overlap_and_gap_cancel() {
        let tiles = [
            [-5, -2, -3, 0],
            [-5, 0, -3, 2],
            [-3, -2, 0, 2],
            [0, 0, 2, 2],
            [3, -2, 5, 2],
            [-1, -2, 3, 0],
        ];
        let area = |r: &Tile| (r[2] - r[0]) * (r[3] - r[1]);
        assert_eq!(tiles.iter().map(area).sum::<i32>(), 10 * 4);
        check(&tiles, false);
    }

    /// Isti pravougaonik više puta.
    #[test]
    fn repeated() {
        let tile = [2, -1, 4, 3];
        check(&[tile, tile], false);
        // tri puta: neparna su baš četiri ugla, a površina nije dobra
        check(&[tile, tile, tile], false);
        // površina je dobra i neparna su četiri temena, ali ne spoljna
        check(&[[0, 0, 1, 1], [2, 0, 3, 1], [2, 0, 3, 1]], false);
        check(&[[2, 0, 3, 1], [0, 0, 1, 1], [2, 0, 3, 1]], false);
    }

    /// Jedna površina je 4 · 10^10, i ne staje u i32.
    #[test]
    fn largest_coordinates() {
        let m = 100_000;
        check(&[[-m, -m, m, m]], true);
        check(&[[-m, -m, 0, m], [0, -m, m, 0], [0, 0, m, m]], true);
        // Višak površine je tačno 2^33, pa ga i32 ne bi ni primetio. Pošto
        // je kvadrat ubačen dvaput, ni temena ne odaju grešku.
        let extra = [-65_536, 0, 0, 65_536];
        check(&[[-m, -m, m, m], extra, extra], false);
        check(&[[-m, -m, m, m], [-m, -m, m, m]], false);
    }

    struct Random(u64);
    impl Random {
        fn below(&mut self, limit: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            ((self.0 >> 20) % limit as u64) as usize
        }
        /// Ispravno pokrivanje: slučajna pločica se seče na dve.
        fn cut(&mut self, whole: Tile, n: usize) -> Vec<Tile> {
            let mut tiles = vec![whole];
            let mut tries = 0;
            while tiles.len() < n && tries < 20 * n {
                tries += 1;
                let at = self.below(tiles.len());
                let (k, r) = (self.below(2), tiles[at]);
                if r[k + 2] - r[k] < 2 {
                    continue;
                }
                let line = r[k] + 1 + self.below((r[k + 2] - r[k] - 1) as usize) as i32;
                let mut second = r;
                tiles[at][k + 2] = line;
                second[k] = line;
                tiles.push(second);
            }
            for i in (1..tiles.len()).rev() {
                tiles.swap(i, self.below(i + 1));
            }
            tiles
        }
    }

    #[test]
    fn random_against_definition() {
        let mut random = Random(0x9E37_79B9_7F4A_7C15);
        let mut yes = 0;
        for round in 0..20_000 {
            let n = 1 + random.below(9);
            let mut tiles = random.cut([-3, -2, 3, 3], n);
            // Većina se pokvari: pomeri, udvostruči, zameni ili izbaci.
            let at = random.below(tiles.len());
            match round % 5 {
                0 => {}
                1 => {
                    let (k, by) = (random.below(2), random.below(3) as i32 - 1);
                    tiles[at][k] += by;
                    tiles[at][k + 2] += by;
                }
                2 => {
                    let copy = tiles[at];
                    let to = random.below(tiles.len());
                    tiles[to] = copy;
                }
                3 => tiles.push([-1, -1, 1, 2]),
                _ => {
                    // ceo haos: nekoliko malih pravougaonika bez reda
                    tiles = (0..n)
                        .map(|_| {
                            let (x, y) = (random.below(3) as i32, random.below(2) as i32);
                            let (w, h) = (random.below(2) as i32, random.below(2) as i32);
                            [x, y, x + 1 + w, y + 1 + h]
                        })
                        .collect();
                }
            }
            let expected = by_definition(&tiles);
            yes += usize::from(expected);
            check(&tiles, expected);
        }
        assert!(yes > 4_000, "premalo ispravnih: {yes}");
    }

    /// Površina i spoljna temena se slažu tek zajedno. Svaka provera za
    /// sebe propušta neki pogrešan ulaz; obe zajedno nijedan.
    #[test]
    fn neither_check_is_enough_alone() {
        let area = |tiles: &[Tile]| {
            let edge = |k: usize| tiles.iter().map(move |r| r[k]);
            let whole = (edge(2).max().unwrap() - edge(0).min().unwrap())
                * (edge(3).max().unwrap() - edge(1).min().unwrap());
            let one = |r: &Tile| (r[2] - r[0]) * (r[3] - r[1]);
            tiles.iter().map(one).sum::<i32>() == whole
        };
        // Svi skupovi (sa ponavljanjem) do četiri pravougaonika u 3 × 2.
        let mut all = Vec::new();
        for x1 in 0..3 {
            for x2 in x1 + 1..=3 {
                for y1 in 0..2 {
                    for y2 in y1 + 1..=2 {
                        all.push([x1, y1, x2, y2]);
                    }
                }
            }
        }
        let mut only_area = 0;
        let mut stack: Vec<Vec<usize>> = (0..all.len()).map(|i| vec![i]).collect();
        while let Some(picked) = stack.pop() {
            let tiles: Vec<Tile> = picked.iter().map(|&i| all[i]).collect();
            let expected = by_definition(&tiles);
            check(&tiles, expected);
            only_area += usize::from(area(&tiles) && !expected);
            if picked.len() < 4 {
                stack.extend((picked[picked.len() - 1]..all.len()).map(|i| {
                    let mut next = picked.clone();
                    next.push(i);
                    next
                }));
            }
        }
        assert!(only_area > 0);
    }

    /// Najveći broj pravougaonika. Provera parova je kvadratna, pa je
    /// ovde nema.
    #[test]
    fn longest() {
        let fast = |tiles: &[Tile], expected: bool| {
            for (name, solve) in &SOLUTIONS[1..] {
                let input = tiles.iter().map(|r| r.to_vec()).collect();
                assert_eq!(solve(input), expected, "{name}");
            }
        };
        let mut random = Random(42);
        let m = 100_000;
        let mut tiles = random.cut([-m, -m, m, m], 20_000);
        assert_eq!(tiles.len(), 20_000);
        fast(&tiles, true);
        tiles[7] = tiles[8];
        fast(&tiles, false);
        // Trake preko cele širine: sve su otvorene istovremeno.
        let mut strips: Vec<Tile> = (0..20_000).map(|i| [-m, i, m, i + 1]).collect();
        fast(&strips, true);
        strips[500] = strips[19_000];
        fast(&strips, false);
    }
}
