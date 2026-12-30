//! LeetCode 363: Max Sum of Rectangle No Larger Than K.
//! https://leetcode.com/problems/max-sum-of-rectangle-no-larger-than-k/
//!
//! U tabeli celih brojeva nađi pravougaonik sa najvećim zbirom koji ne
//! prelazi k, i vrati taj zbir. Tabela je do 100 × 100, brojevi od -100 do
//! 100, a k od -10^5 do 10^5. Bar jedan takav pravougaonik postoji.

pub mod all_rectangles;
pub mod kadane_first;
pub mod ordered_set;

pub type Solution = fn(Vec<Vec<i32>>, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("all_rectangles", all_rectangles::max_sum_submatrix),
    ("ordered_set", ordered_set::max_sum_submatrix),
    ("kadane_first", kadane_first::max_sum_submatrix),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Prost oblik: svaki pravougaonik se sabere polje po polje.
    fn reference(matrix: &[Vec<i32>], k: i32) -> i32 {
        let (rows, cols) = (matrix.len(), matrix[0].len());
        let mut best = i32::MIN;
        for top in 0..rows {
            for bottom in top..rows {
                for left in 0..cols {
                    for right in left..cols {
                        let lines = &matrix[top..=bottom];
                        let sum = lines.iter().flat_map(|row| &row[left..=right]).sum();
                        if sum <= k {
                            best = best.max(sum);
                        }
                    }
                }
            }
        }
        best
    }

    fn check(matrix: &[Vec<i32>], k: i32) -> i32 {
        let expected = reference(matrix, k);
        assert!(expected > i32::MIN, "nema nijednog: {matrix:?}, {k}");
        for (name, solve) in SOLUTIONS {
            assert_eq!(
                solve(matrix.to_vec(), k),
                expected,
                "{name}: {matrix:?}, {k}"
            );
        }
        expected
    }

    /// Ista tabela okrenuta: redovi postaju kolone.
    fn turned(matrix: &[Vec<i32>]) -> Vec<Vec<i32>> {
        (0..matrix[0].len())
            .map(|c| matrix.iter().map(|row| row[c]).collect())
            .collect()
    }

    fn generator() -> impl FnMut(usize) -> usize {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        }
    }

    #[test]
    fn leetcode_examples() {
        assert_eq!(check(&[vec![1, 0, 1], vec![0, -2, 3]], 2), 2);
        assert_eq!(check(&[vec![2, 2, -1]], 3), 3);
    }

    #[test]
    fn borders() {
        assert_eq!(check(&[vec![5]], 5), 5);
        assert_eq!(check(&[vec![-100]], -100), -100);
        // Sve negativno: najbolji je najmanji gubitak, ne prazan deo.
        assert_eq!(check(&[vec![-5, -2], vec![-7, -3]], 0), -2);
        // Granica je negativna, pa se skupljaju baš negativni brojevi.
        assert_eq!(check(&[vec![-5, -2], vec![-7, -3]], -6), -7);
        assert_eq!(check(&[vec![-1, -1, -1, -1, 9]], -3), -3);
        // Najveći zbir je 9, preko granice. Najbolji dozvoljen je kraći
        // deo, i Kadaneov postupak ga sam nikad ne bi našao.
        assert_eq!(check(&[vec![4, -1, 6]], 8), 6);
        assert_eq!(check(&[vec![2, -4, 7]], 5), 5);
        // Prvi primer sa stranice, i njegova okrenuta tabela.
        let page = [vec![-1, 0, -2, 2], vec![2, 4, 0, -2], vec![2, -2, 2, 5]];
        for k in -2..13 {
            assert_eq!(check(&page, k), check(&turned(&page), k));
        }
        assert_eq!(check(&page, 9), 8);
    }

    #[test]
    fn random() {
        let mut below = generator();
        for round in 0..6_000 {
            let (rows, cols) = (1 + below(7), 1 + below(7));
            let top = [1, 5, 20, 100][round % 4];
            let matrix: Vec<Vec<i32>> = (0..rows)
                .map(|_| {
                    (0..cols)
                        .map(|_| below(2 * top + 1) as i32 - top as i32)
                        .collect()
                })
                .collect();
            // Granica nije ispod najmanjeg polja, pa odgovor postoji.
            let least = matrix.iter().flatten().min().copied().unwrap_or(0);
            check(&matrix, least + below(4 * top + 1) as i32);
        }
    }

    /// Kvadratna i izdužene tabele, i kad tačno k ne može da se dostigne.
    #[test]
    fn long_and_narrow() {
        let mut below = generator();
        for (rows, cols) in [(60, 2), (2, 60), (100, 1), (1, 100), (16, 16)] {
            for k in [-101, 1, 77, 100_000] {
                let even: Vec<Vec<i32>> = (0..rows)
                    .map(|_| (0..cols).map(|_| (below(101) as i32 - 50) * 2).collect())
                    .collect();
                let mut matrix = even;
                matrix[0][0] = -102;
                check(&matrix, k);
            }
        }
    }

    /// Najviše što zadatak dozvoljava. Prost oblik je ovde prespor, pa se
    /// rešenja porede međusobno i sa poznatim zbirovima.
    #[test]
    fn largest() {
        for (value, k, expected) in [
            (100, 100_000, 100_000),
            (100, 99_999, 99_000 + 900),
            (-100, 100_000, -100),
            (-100, -100_000, -100_000),
        ] {
            let matrix = vec![vec![value; 100]; 100];
            for (name, solve) in SOLUTIONS {
                assert_eq!(solve(matrix.clone(), k), expected, "{name}: {value}, {k}");
            }
        }
        let mut below = generator();
        let matrix: Vec<Vec<i32>> = (0..100)
            .map(|_| (0..100).map(|_| (below(101) as i32 - 50) * 2).collect())
            .collect();
        // Zbirovi su parni, pa se 1 ne može dostići i ništa se ne prekida.
        let answers = SOLUTIONS.map(|(_, solve)| solve(matrix.clone(), 1));
        assert_eq!(answers, [0; 3]);
    }
}
