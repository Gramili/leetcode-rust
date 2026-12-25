//! Čuva se samo tabela, a svaki pravougaonik se sabira kad neko pita.
//! Izmena O(1), zbir O(m · n); memorija O(m · n).

pub struct NumMatrix {
    matrix: Vec<Vec<i32>>,
}

impl NumMatrix {
    pub fn new(matrix: Vec<Vec<i32>>) -> Self {
        NumMatrix { matrix }
    }

    /// Polje dobija novu vrednost; ništa drugo ne zavisi od njega.
    pub fn update(&mut self, row: i32, col: i32, val: i32) {
        self.matrix[row as usize][col as usize] = val;
    }

    /// Zbir pravougaonika; oba zadata ugla mu pripadaju.
    pub fn sum_region(&self, row1: i32, col1: i32, row2: i32, col2: i32) -> i32 {
        let columns = col1 as usize..col2 as usize + 1;
        self.matrix[row1 as usize..=row2 as usize]
            .iter()
            // Iz svakog reda samo tražene kolone.
            .map(|row| row[columns.clone()].iter().sum::<i32>())
            .sum()
    }
}
