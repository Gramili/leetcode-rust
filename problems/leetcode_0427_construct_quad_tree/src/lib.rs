//! LeetCode 427: Construct Quad Tree.
//! https://leetcode.com/problems/construct-quad-tree/
//!
//! Tabela n × n od nula i jedinica, gde je n stepen dvojke od 1 do 64.
//! Jednobojan kvadrat je list; ostali se dele na četiri jednaka, redom gore
//! levo, gore desno, dole levo, dole desno. Vraća se koren.

pub mod bit_rows;
pub mod check_square;
pub mod merge_leaves;
pub mod prefix_sums;

use leetcode_types::QuadNode;

pub type Solver = fn(Vec<Vec<i32>>) -> Option<Box<QuadNode>>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("check_square", check_square::construct),
    ("merge_leaves", merge_leaves::construct),
    ("prefix_sums", prefix_sums::construct),
    ("bit_rows", bit_rows::construct),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::quad_to_vec;

    /// Proverava stablo prema tabeli, bez ijednog rešenja: list pokriva
    /// samo svoju boju, a četiri lista iste boje ne smeju da ostanu podeljena.
    /// Vraća broj čvorova.
    fn covers(node: &QuadNode, grid: &[Vec<i32>], r: usize, c: usize, size: usize) -> usize {
        let children = [
            &node.top_left,
            &node.top_right,
            &node.bottom_left,
            &node.bottom_right,
        ];
        if node.is_leaf {
            assert!(children.iter().all(|child| child.is_none()));
            for row in &grid[r..r + size] {
                assert!(row[c..c + size].iter().all(|&x| (x == 1) == node.val));
            }
            return 1;
        }
        let half = size / 2;
        assert!(half > 0, "podeljeno jedno polje");
        let children = children.map(|child| child.as_ref().expect("nema deteta"));
        let color = children[0].val;
        assert!(
            children.iter().any(|x| !x.is_leaf || x.val != color),
            "četiri ista lista nisu spojena"
        );
        let places = [(r, c), (r, c + half), (r + half, c), (r + half, c + half)];
        let below: usize = children
            .iter()
            .zip(places)
            .map(|(child, (r, c))| covers(child, grid, r, c, half))
            .sum();
        below + 1
    }

    /// Broj čvorova, isti za sva rešenja.
    fn check(grid: &[Vec<i32>]) -> usize {
        let mut nodes = 0;
        for (name, solve) in SOLUTIONS {
            let root = solve(grid.to_vec());
            let count = covers(root.as_ref().expect(name), grid, 0, 0, grid.len());
            assert!(nodes == 0 || nodes == count, "{name}");
            nodes = count;
        }
        nodes
    }

    fn table(n: usize, cell: impl Fn(usize, usize) -> bool) -> Vec<Vec<i32>> {
        let row = |r| (0..n).map(|c| i32::from(cell(r, c))).collect();
        (0..n).map(row).collect()
    }

    #[test]
    fn leetcode_examples() {
        let grid = [vec![0, 1], vec![1, 0]];
        assert_eq!(check(&grid), 5);
        for (_, solve) in SOLUTIONS {
            let levels = quad_to_vec(&solve(grid.to_vec()));
            let leaves = [(true, false), (true, true), (true, true), (true, false)];
            assert!(!levels[0].unwrap().0);
            assert_eq!(levels[1..], leaves.map(Some));
        }
        // Gore levo i dole levo jedinice, dole desno nule, gore desno mešano.
        let grid = table(8, |r, c| c < 4 || ((2..4).contains(&r)));
        assert_eq!(check(&grid), 9);
    }

    #[test]
    fn smallest_and_uniform() {
        for color in [0, 1] {
            for n in [1, 2, 4, 8, 16, 32, 64] {
                assert_eq!(check(&vec![vec![color; n]; n]), 1);
            }
        }
    }

    /// Šahovska tabla: nijedan kvadrat veći od polja nije jednobojan.
    #[test]
    fn chessboard_is_full() {
        let mut nodes = 1;
        for n in [2, 4, 8, 16, 32, 64] {
            nodes = 4 * nodes + 1;
            assert_eq!(check(&table(n, |r, c| (r + c) % 2 == 1)), nodes);
        }
        assert_eq!(nodes, 5_461);
    }

    /// Jedno polje druge boje, na svakom mestu: deli se samo put do njega.
    #[test]
    fn one_odd_cell() {
        for n in [2_usize, 4, 8, 16] {
            let depth = n.trailing_zeros() as usize;
            for at in 0..n * n {
                let grid = table(n, |r, c| r * n + c == at);
                assert_eq!(check(&grid), 4 * depth + 1);
            }
        }
        let grid = table(64, |r, c| (r, c) != (63, 63));
        assert_eq!(check(&grid), 25);
    }

    /// Dete koje nije list ima val = true, a da kvadrat nije sav od jedinica.
    #[test]
    fn inner_nodes_are_not_ones() {
        assert_eq!(check(&table(4, |r, c| r % 2 == 0 || c % 2 == 0)), 21);
        assert_eq!(check(&table(4, |r, c| r >= 2 || c >= 2 || r + c == 0)), 9);
    }

    #[test]
    fn every_small_table() {
        for mask in 0..1_u32 << 16 {
            check(&table(4, |r, c| mask >> (4 * r + c) & 1 == 1));
        }
    }

    #[test]
    fn random_tables() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for _ in 0..1_500 {
            let n = 1 << below(7);
            let mut grid = vec![vec![below(2) as i32; n]; n];
            // Nekoliko pravougaonika preko podloge: ima i velikih listova.
            for _ in 0..below(6) {
                let (r, c, color) = (below(n), below(n), below(2) as i32);
                let (h, w) = (1 + below(n - r), 1 + below(n - c));
                for row in &mut grid[r..r + h] {
                    row[c..c + w].fill(color);
                }
            }
            check(&grid);
        }
    }
}
