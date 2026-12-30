//! Svaki red je jedan broj od 64 bita, pa se deo reda proverava odjednom.
//! Vreme O(n²), dodatna memorija O(n). Važi za n do 64, koliko je i dato.

use leetcode_types::QuadNode;

pub fn construct(grid: Vec<Vec<i32>>) -> Option<Box<QuadNode>> {
    /// Kvadrat od `rows.len()` redova, sa `shift` kolona desno od njega.
    fn build(rows: &[u64], shift: usize) -> Box<QuadNode> {
        let size = rows.len();
        // Najnižih `size` bitova su jedinice.
        let full = u64::MAX >> (64 - size);
        let first = (rows[0] >> shift) & full;
        // Prvi red jednobojan, a svaki sledeći isti kao on.
        let plain = (first == 0 || first == full)
            && rows[1..].iter().all(|row| (row >> shift) & full == first);
        if plain {
            return Box::new(QuadNode::new(first != 0, true));
        }

        let half = size / 2;
        let (top, bottom) = rows.split_at(half);
        let mut node = QuadNode::new(true, false);
        // Prva kolona je najviši bit, pa leva polovina ima veći pomeraj.
        node.top_left = Some(build(top, shift + half));
        node.top_right = Some(build(top, shift));
        node.bottom_left = Some(build(bottom, shift + half));
        node.bottom_right = Some(build(bottom, shift));
        Box::new(node)
    }

    // Red 1, 0, 1, 1 postaje broj 1011 u binarnom zapisu.
    let rows: Vec<u64> = grid
        .iter()
        .map(|row| row.iter().fold(0, |bits, &x| (bits << 1) | x as u64))
        .collect();
    Some(build(&rows, 0))
}
