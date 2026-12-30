//! Prefiksni zbirovi po tabeli: broj jedinica u kvadratu iz četiri broja.
//! Vreme O(n²), dodatna memorija O(n²).

use leetcode_types::QuadNode;

pub fn construct(grid: Vec<Vec<i32>>) -> Option<Box<QuadNode>> {
    /// Zbirovi od gornjeg levog ugla, red za redom u jednom nizu.
    struct Sums {
        cells: Vec<i32>,
        width: usize,
    }

    impl Sums {
        fn node(&self, row: usize, col: usize, size: usize) -> Box<QuadNode> {
            let at = |r: usize, c: usize| self.cells[r * self.width + c];
            let (end_row, end_col) = (row + size, col + size);
            // Prvih end_row redova u ovim kolonama, bez onih iznad.
            let above = at(row, end_col) - at(row, col);
            let ones = at(end_row, end_col) - at(end_row, col) - above;

            // Nijedna jedinica, ili su sva polja jedinice.
            if ones == 0 || ones as usize == size * size {
                return Box::new(QuadNode::new(ones > 0, true));
            }

            let half = size / 2;
            let (mid_row, mid_col) = (row + half, col + half);
            let mut node = QuadNode::new(true, false);
            node.top_left = Some(self.node(row, col, half));
            node.top_right = Some(self.node(row, mid_col, half));
            node.bottom_left = Some(self.node(mid_row, col, half));
            node.bottom_right = Some(self.node(mid_row, mid_col, half));
            Box::new(node)
        }
    }

    let n = grid.len();
    let width = n + 1;
    // Nulti red i nulta kolona ostaju nule.
    let mut cells = vec![0; width * width];
    for (r, row) in grid.iter().enumerate() {
        let mut line = 0;
        for (c, x) in row.iter().enumerate() {
            line += x;
            let above = cells[r * width + c + 1];
            cells[(r + 1) * width + c + 1] = above + line;
        }
    }
    Some(Sums { cells, width }.node(0, 0, n))
}
