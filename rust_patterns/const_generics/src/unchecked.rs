/// Tabela brojeva, red po red u jednom nizu.
pub struct Matrix {
    pub rows: usize,
    pub cols: usize,
    pub data: Vec<i64>,
}

impl Matrix {
    /// Proizvod: red iz ove tabele puta kolona iz druge.
    pub fn mul(&self, other: &Matrix) -> Matrix {
        let mut data = Vec::with_capacity(self.rows * other.cols);
        for r in 0..self.rows {
            for c in 0..other.cols {
                let mut sum = 0;
                // Podrazumeva se da druga tabela ima baš ovoliko redova.
                for k in 0..self.cols {
                    let left = self.data[r * self.cols + k];
                    sum += left * other.data[k * other.cols + c];
                }
                data.push(sum);
            }
        }
        Matrix {
            rows: self.rows,
            cols: other.cols,
            data,
        }
    }
}
