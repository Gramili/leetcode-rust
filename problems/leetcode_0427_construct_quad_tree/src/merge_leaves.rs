//! Odozdo: četiri gotova dela, a četiri lista iste boje postaju jedan.
//! Vreme O(n²), dodatna memorija O(log n).

use leetcode_types::QuadNode;

pub fn construct(grid: Vec<Vec<i32>>) -> Option<Box<QuadNode>> {
    /// Čvor se vraća kao vrednost: Box dobija tek kad ostane u stablu.
    fn build(rows: &[Vec<i32>], left: usize, size: usize) -> QuadNode {
        if size == 1 {
            return QuadNode::new(rows[0][left] == 1, true);
        }

        let half = size / 2;
        let (top, bottom) = rows.split_at(half);
        let parts = [
            build(top, left, half),
            build(top, left + half, half),
            build(bottom, left, half),
            build(bottom, left + half, half),
        ];

        // Ista boja nije dovoljna: sva četiri moraju da budu listovi.
        let color = parts[0].val;
        if parts.iter().all(|part| part.is_leaf && part.val == color) {
            return QuadNode::new(color, true);
        }

        let [top_left, top_right, bottom_left, bottom_right] =
            parts.map(|part| Some(Box::new(part)));
        QuadNode {
            val: true,
            is_leaf: false,
            top_left,
            top_right,
            bottom_left,
            bottom_right,
        }
    }

    Some(Box::new(build(&grid, 0, grid.len())))
}
