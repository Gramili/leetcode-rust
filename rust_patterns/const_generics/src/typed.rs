use std::array::from_fn;

/// Tabela od R redova i C kolona. Oba broja su deo tipa.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Matrix<const R: usize, const C: usize>(pub [[i64; C]; R]);

impl<const R: usize, const C: usize> Matrix<R, C> {
    /// Druga tabela mora da ima C redova; broj kolona K je slobodan.
    pub fn mul<const K: usize>(&self, by: &Matrix<C, K>) -> Matrix<R, K> {
        // Obe dužine su C, pa k ne može da izađe ni iz jedne tabele.
        let cell = |r: usize, c: usize| {
            let parts = (0..C).map(|k| self.0[r][k] * by.0[k][c]);
            parts.sum()
        };
        Matrix(from_fn(|r| from_fn(|c| cell(r, c))))
    }

    /// Ulaz čija se veličina zna tek u radu: provera na jednom mestu.
    pub fn from_rows(rows: &[Vec<i64>]) -> Option<Self> {
        let mut out = [[0; C]; R];
        if rows.len() != R {
            return None;
        }
        for (to, from) in out.iter_mut().zip(rows) {
            // Red pogrešne dužine odbija sama konverzija.
            *to = from.as_slice().try_into().ok()?;
        }
        Some(Matrix(out))
    }
}
