//! LeetCode 6: Zigzag Conversion.
//! https://leetcode.com/problems/zigzag-conversion/
//!
//! Slova teksta `s` se upisuju cik-cak u `num_rows` redova: nadole, pa koso
//! nagore, i tako do kraja. Vrati tekst koji se dobije čitanjem po redovima.

pub mod grid;
pub mod row_buffers;
pub mod visit_by_row;

pub type Solver = fn(String, i32) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("grid", grid::convert),
    ("row_buffers", row_buffers::convert),
    ("visit_by_row", visit_by_row::convert),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, rows: i32, expected: &str) {
        for (name, solve) in SOLUTIONS {
            let got = solve(s.to_string(), rows);
            assert_eq!(got, expected, "{name}: s={s:?} k={rows}");
        }
    }

    /// Nezavisan račun: red slova i je njegovo rastojanje od vrha putanje,
    /// a stabilno sortiranje po redu čuva redosled unutar reda.
    fn by_sorting(s: &str, rows: usize) -> String {
        let cycle = (2 * rows - 2).max(1);
        let mut letters: Vec<(usize, char)> = s
            .chars()
            .enumerate()
            .map(|(i, c)| ((i % cycle).min(cycle - i % cycle), c))
            .collect();
        if rows > 1 {
            letters.sort_by_key(|&(row, _)| row);
        }
        letters.into_iter().map(|(_, c)| c).collect()
    }

    #[test]
    fn leetcode_examples() {
        check("PAYPALISHIRING", 3, "PAHNAPLSIIGYIR");
        check("PAYPALISHIRING", 4, "PINALSIGYAHRPI");
        check("A", 1, "A");
    }

    #[test]
    fn single_row_and_more_rows_than_letters() {
        check("ABCDE", 1, "ABCDE");
        check("ABCD", 4, "ABCD");
        check("AB", 1000, "AB");
        check("A", 1000, "A");
    }

    /// Sa dva reda nema dijagonale: parni indeksi, pa neparni.
    #[test]
    fn two_rows_split_even_and_odd() {
        check("ABCDEFG", 2, "ACEGBDF");
    }

    #[test]
    fn punctuation_is_kept() {
        check("a,b.C,", 3, "aC,.,b");
    }

    /// Svaka dužina do 60 sa svakim brojem redova, uključujući k > n.
    #[test]
    fn all_small_shapes() {
        let letters: String = ('A'..='Z')
            .chain('a'..='z')
            .chain("012345.,".chars())
            .collect();
        for n in 1..=letters.len() {
            for rows in 1..=n + 2 {
                let s = &letters[..n];
                check(s, rows as i32, &by_sorting(s, rows));
            }
        }
    }

    #[test]
    fn upper_limits() {
        let s: String = (0..1000).map(|i| (b'a' + (i % 26) as u8) as char).collect();
        for rows in [1, 2, 3, 500, 999, 1000] {
            check(&s, rows, &by_sorting(&s, rows as usize));
        }
    }
}
