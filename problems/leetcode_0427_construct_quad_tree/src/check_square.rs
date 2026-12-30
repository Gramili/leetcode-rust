//! Odozgo: svaki kvadrat se pregleda ceo, pa se deli ako nije jednobojan.
//! Vreme O(n² log n), dodatna memorija O(log n).

use leetcode_types::QuadNode;

pub fn construct(grid: Vec<Vec<i32>>) -> Option<Box<QuadNode>> {
    /// Kvadrat čiji su redovi `rows`, a kolone od `left`, široke `size`.
    fn build(rows: &[Vec<i32>], left: usize, size: usize) -> Box<QuadNode> {
        let color = rows[0][left];
        // all staje na prvom polju druge boje.
        let plain = rows
            .iter()
            .all(|row| row[left..left + size].iter().all(|&x| x == color));
        if plain {
            return Box::new(QuadNode::new(color == 1, true));
        }

        // Kvadrat 1 × 1 je uvek jednobojan, pa je ovde size bar 2.
        let half = size / 2;
        let (top, bottom) = rows.split_at(half);
        let mut node = QuadNode::new(true, false);
        node.top_left = Some(build(top, left, half));
        node.top_right = Some(build(top, left + half, half));
        node.bottom_left = Some(build(bottom, left, half));
        node.bottom_right = Some(build(bottom, left + half, half));
        Box::new(node)
    }

    Some(build(&grid, 0, grid.len()))
}
