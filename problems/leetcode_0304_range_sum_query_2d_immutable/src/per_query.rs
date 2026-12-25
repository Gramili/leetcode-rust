//! Svako pitanje sabira sva polja svog pravougaonika.
//! Priprema O(1), pitanje O(m · n); dodatna memorija O(1).

pub struct NumMatrix {
    matrix: Vec<Vec<i32>>,
}

impl NumMatrix {
    pub fn new(matrix: Vec<Vec<i32>>) -> Self {
        // Tabela se samo preuzme.
        NumMatrix { matrix }
    }

    pub fn sum_region(&self, row1: i32, col1: i32, row2: i32, col2: i32) -> i32 {
        let mut sum = 0;
        for row in &self.matrix[row1 as usize..=row2 as usize] {
            // Iz svakog reda samo kolone pravougaonika, sa oba kraja.
            sum += row[col1 as usize..=col2 as usize].iter().sum::<i32>();
        }
        sum
    }
}
