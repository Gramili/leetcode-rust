//! Zbir od gornjeg levog ugla do svakog mesta: pitanje su četiri čitanja.
//! Izmena O(m · n), zbir O(1); memorija O(m · n).

pub struct NumMatrix {
    // sums[r][c] je zbir prvih r redova i prvih c kolona.
    sums: Vec<Vec<i32>>,
}

impl NumMatrix {
    pub fn new(matrix: Vec<Vec<i32>>) -> Self {
        let columns = matrix[0].len();
        // Red i kolona nula ostaju prazni, pa ivica nije poseban slučaj.
        let mut sums = vec![vec![0; columns + 1]];
        for row in &matrix {
            let above = &sums[sums.len() - 1];
            let mut next = vec![0; columns + 1];
            let mut in_row = 0;
            for (c, x) in row.iter().enumerate() {
                in_row += x;
                next[c + 1] = above[c + 1] + in_row;
            }
            sums.push(next);
        }
        NumMatrix { sums }
    }

    /// Četiri ugla: višak gore i levo se oduzme, a presek vrati.
    fn between(&self, r1: usize, c1: usize, r2: usize, c2: usize) -> i32 {
        self.sums[r2][c2] - self.sums[r1][c2] - self.sums[r2][c1] + self.sums[r1][c1]
    }

    pub fn update(&mut self, row: i32, col: i32, val: i32) {
        let (r, c) = (row as usize, col as usize);
        // Staro polje je pravougaonik 1 × 1.
        let delta = val - self.between(r, c, r + 1, c + 1);
        // Polje ulazi u svaki zbir koji se završava ispod i desno.
        for sums in &mut self.sums[r + 1..] {
            for sum in &mut sums[c + 1..] {
                *sum += delta;
            }
        }
    }

    /// Zbir pravougaonika; oba zadata ugla mu pripadaju.
    pub fn sum_region(&self, row1: i32, col1: i32, row2: i32, col2: i32) -> i32 {
        let (r1, c1) = (row1 as usize, col1 as usize);
        self.between(r1, c1, row2 as usize + 1, col2 as usize + 1)
    }
}
