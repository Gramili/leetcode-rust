//! LeetCode 302: Smallest Rectangle Enclosing Black Pixels.
//! https://leetcode.com/problems/smallest-rectangle-enclosing-black-pixels/
//!
//! Slika m × n ima bela ('0') i crna ('1') polja. Sva crna su jedna oblast,
//! povezana gore, dole, levo i desno, a (x, y) je jedno od njih: red i
//! kolona. Vrati površinu najmanjeg pravougaonika, sa stranicama uz ivice
//! slike, koji sadrži sva crna. Traži se manje od O(m · n) vremena.
//! m i n su od 1 do 100.

pub mod binary_search;
pub mod flood;
pub mod full_scan;

pub type Solver = fn(Vec<Vec<char>>, i32, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("full_scan", full_scan::min_area),
    ("flood", flood::min_area),
    ("binary_search", binary_search::min_area),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn picture(rows: &[&str]) -> Vec<Vec<char>> {
        rows.iter().map(|row| row.chars().collect()).collect()
    }

    /// Odgovor ne sme da zavisi od toga koje je crno polje dato.
    fn check(image: &[Vec<char>], expected: i32) {
        for (r, row) in image.iter().enumerate() {
            for c in (0..row.len()).filter(|&c| row[c] == '1') {
                check_from(image, r, c, expected);
            }
        }
    }

    fn check_from(image: &[Vec<char>], r: usize, c: usize, expected: i32) {
        for (name, solve) in SOLUTIONS {
            let got = solve(image.to_vec(), r as i32, c as i32);
            assert_eq!(got, expected, "{name}: ({r}, {c}) {image:?}");
        }
    }

    /// Po definiciji: najmanji od svih pravougaonika van kojih nema crnog.
    fn reference(image: &[Vec<char>]) -> i32 {
        let (rows, cols) = (image.len(), image[0].len());
        let mut best = i32::MAX;
        for top in 0..rows {
            for bottom in top..rows {
                for left in 0..cols {
                    for right in left..cols {
                        let covers = (0..rows).all(|r| {
                            (0..cols).all(|c| {
                                image[r][c] == '0'
                                    || ((top..=bottom).contains(&r) && (left..=right).contains(&c))
                            })
                        });
                        if covers {
                            best = best.min(((bottom - top + 1) * (right - left + 1)) as i32);
                        }
                    }
                }
            }
        }
        best
    }

    #[test]
    fn leetcode_examples() {
        let image = picture(&["0010", "0110", "0100"]);
        check_from(&image, 0, 2, 6);
        check(&image, 6);
        check_from(&picture(&["1"]), 0, 0, 1);
    }

    #[test]
    fn small_and_borders() {
        check(&picture(&["0001000"]), 1);
        check(&picture(&["0", "1", "1", "0"]), 2);
        check(&picture(&["1111111"]), 7);
        check(&picture(&["111", "111", "111"]), 9);
        // Uglovi slike povezani dugačkim putem.
        check(&picture(&["1000", "1000", "1111", "0001"]), 16);
        // Prsten: u redu x ima belih polja između crnih.
        check(&picture(&["00000", "01110", "01010", "01110", "00000"]), 9);
        // Početni primer sa stranice.
        check(
            &picture(&[
                "00000000", "00010000", "01110000", "01011000", "00001000", "00000000",
            ]),
            16,
        );
    }

    #[test]
    fn largest() {
        let make = |black: fn(usize, usize) -> bool| -> Vec<Vec<char>> {
            let pixel = |r, c| if black(r, c) { '1' } else { '0' };
            (0..100)
                .map(|r| (0..100).map(|c| pixel(r, c)).collect())
                .collect()
        };
        check_from(&make(|_, _| true), 57, 3, 10_000);
        for (r, c) in [(0, 0), (0, 99), (99, 0), (99, 99), (50, 50)] {
            let mut image = make(|_, _| false);
            image[r][c] = '1';
            check(&image, 1);
        }
        // Zmija kroz celu sliku i dijagonalno stepenište.
        let snake =
            |r: usize, c: usize| r.is_multiple_of(2) || c == if r % 4 == 1 { 99 } else { 0 };
        check_from(&make(snake), 0, 0, 10_000);
        check(&make(|r, c| r == c || r == c + 1), 10_000);
    }

    /// Nasumične povezane oblasti: rastu od jednog polja, sused po sused.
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
            let (rows, cols) = (1 + below(7), 1 + below(7));
            let mut image = vec![vec!['0'; cols]; rows];
            let mut black = vec![(below(rows), below(cols))];
            image[black[0].0][black[0].1] = '1';
            for _ in 0..below(3 * rows * cols) {
                let (r, c) = black[below(black.len())];
                let (r, c) =
                    [(r + 1, c), (r, c + 1), (r.max(1) - 1, c), (r, c.max(1) - 1)][below(4)];
                if r < rows && c < cols && image[r][c] == '0' {
                    image[r][c] = '1';
                    black.push((r, c));
                }
            }
            check(&image, reference(&image));
        }
    }
}
