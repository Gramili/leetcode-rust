//! Sparse table: za svako mesto najmanji u komadima dužine 1, 2, 4, 8...
//! Svaki opseg pokriju dva takva komada, koji smeju da se preklope.
//! Pravljenje O(n log n), pitanje O(1), memorija O(n log n).

pub struct Sparse {
    /// `rows[k][i]` je najmanji među 2^k elemenata od mesta `i`.
    rows: Vec<Vec<i32>>,
}

impl Sparse {
    pub fn new(items: &[i32]) -> Self {
        let mut rows = vec![items.to_vec()];
        let mut half = 1;
        while 2 * half <= items.len() {
            let last = &rows[rows.len() - 1];
            // Komad je dvaput duži od prethodnog: dve njegove polovine.
            let pairs = last.iter().zip(&last[half..]);
            let next = pairs.map(|(a, b)| *a.min(b)).collect();
            rows.push(next);
            half *= 2;
        }
        Self { rows }
    }

    /// Najmanji od `from` do `to`, bez `to`. Prazan opseg nema najmanjeg.
    pub fn min(&self, from: usize, to: usize) -> Option<i32> {
        let len = to.checked_sub(from).filter(|len| *len > 0)?;
        // Najveći stepen dvojke koji staje: komad je duži od pola opsega.
        let k = len.ilog2() as usize;
        let row = &self.rows[k];
        // Jedan komad od leve ivice, drugi do desne.
        Some(row[from].min(row[to - (1 << k)]))
    }
}
