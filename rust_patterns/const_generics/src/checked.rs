use std::fmt;

/// Tabela brojeva, red po red u jednom nizu.
#[derive(Debug, PartialEq)]
pub struct Matrix {
    rows: usize,
    cols: usize,
    data: Vec<i64>,
}

/// Broj kolona prve i broj redova druge tabele, kad nisu isti.
#[derive(Debug, PartialEq)]
pub struct SizeError {
    pub cols: usize,
    pub rows: usize,
}

impl fmt::Display for SizeError {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "kolona je {}, a redova {}", self.cols, self.rows)
    }
}

impl std::error::Error for SizeError {}

impl Matrix {
    /// None kad broj vrednosti ne odgovara dimenzijama.
    pub fn new(rows: usize, cols: usize, data: Vec<i64>) -> Option<Self> {
        let fits = rows.checked_mul(cols) == Some(data.len());
        fits.then_some(Matrix { rows, cols, data })
    }

    pub fn data(&self) -> &[i64] {
        &self.data
    }

    pub fn mul(&self, other: &Matrix) -> Result<Matrix, SizeError> {
        // Provera stoji ispred računa, pa je indeks ispod uvek ispravan.
        if self.cols != other.rows {
            return Err(SizeError {
                cols: self.cols,
                rows: other.rows,
            });
        }
        let mut data = Vec::with_capacity(self.rows * other.cols);
        for r in 0..self.rows {
            for c in 0..other.cols {
                let left = &self.data[r * self.cols..][..self.cols];
                let right = other.data.iter().skip(c).step_by(other.cols);
                data.push(left.iter().zip(right).map(|(a, b)| a * b).sum());
            }
        }
        Ok(Matrix {
            rows: self.rows,
            cols: other.cols,
            data,
        })
    }
}
