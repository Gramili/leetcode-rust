//! LeetCode 351: Android Unlock Patterns.
//! https://leetcode.com/problems/android-unlock-patterns/
//!
//! Koliko uzoraka na mreži 3 × 3 spaja od m do n različitih tačaka, ako
//! linija ne sme da pređe preko tačke koja još nije upotrebljena. I m i n
//! su od 1 do 9.

pub mod backtracking;
pub mod subset_dp;
pub mod symmetry;

pub type Solution = fn(i32, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("backtracking", backtracking::number_of_patterns),
    ("symmetry", symmetry::number_of_patterns),
    ("subset_dp", subset_dp::number_of_patterns),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Uzor sa drugačijim postupkom: svi nizovi različitih tačaka, a
    /// ispravnost se proverava tek na gotovom nizu, preko koordinata.
    /// Vraća broj ispravnih za svaku dužinu, od 0 do 9.
    fn by_length() -> [i32; 10] {
        fn valid(path: &[i32]) -> bool {
            path.windows(2).enumerate().all(|(i, pair)| {
                let (r1, c1) = (pair[0] / 3, pair[0] % 3);
                let (r2, c2) = (pair[1] / 3, pair[1] % 3);
                (0..9).all(|dot| {
                    let (r, c) = (dot / 3, dot % 3);
                    // na sredini duži, u duplim koordinatama
                    let on_the_way = 2 * r == r1 + r2 && 2 * c == c1 + c2;
                    !on_the_way || path[..i].contains(&dot)
                })
            })
        }
        fn go(path: &mut Vec<i32>, found: &mut [i32; 10]) {
            found[path.len()] += i32::from(!path.is_empty() && valid(path));
            for dot in 0..9 {
                if !path.contains(&dot) {
                    path.push(dot);
                    go(path, found);
                    path.pop();
                }
            }
        }
        let mut found = [0; 10];
        go(&mut Vec::new(), &mut found);
        found
    }

    #[test]
    fn leetcode_examples() {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(1, 1), 9, "{name}");
            assert_eq!(solve(1, 2), 65, "{name}");
        }
    }

    /// Ulaza ima samo 81, pa se proveravaju svi; m > n nema nijedan uzorak.
    #[test]
    fn every_input() {
        let known = by_length();
        assert_eq!(
            known,
            [0, 9, 56, 320, 1624, 7152, 26016, 72912, 140704, 140704]
        );
        for m in 1..=9 {
            for n in 1..=9 {
                let expected: i32 = (m..=n).map(|k| known[k as usize]).sum();
                for (name, solve) in SOLUTIONS {
                    assert_eq!(solve(m, n), expected, "{name}: {m}, {n}");
                }
            }
        }
    }

    /// Brojke koje stranica navodi za najveći ulaz.
    #[test]
    fn numbers_on_the_page() {
        assert_eq!(subset_dp::number_of_patterns(1, 9), 389_497);
        assert_eq!(subset_dp::number_of_patterns(4, 9), 389_112);
    }
}
