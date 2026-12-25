//! Prefiksni zbirovi u svakom redu posebno.
//! Priprema O(m · n), pitanje O(m); memorija O(m · n).

pub struct NumMatrix {
    // rows[r][c] je zbir prvih c brojeva u redu r.
    rows: Vec<Vec<i32>>,
}

impl NumMatrix {
    pub fn new(matrix: Vec<Vec<i32>>) -> Self {
        let mut rows = Vec::with_capacity(matrix.len());
        for row in matrix {
            let mut sums = Vec::with_capacity(row.len() + 1);
            let mut sum = 0;
            // Ispred prve kolone nema ničega.
            sums.push(0);
            for x in row {
                sum += x;
                sums.push(sum);
            }
            rows.push(sums);
        }
        NumMatrix { rows }
    }

    pub fn sum_region(&self, row1: i32, col1: i32, row2: i32, col2: i32) -> i32 {
        let (from, to) = (col1 as usize, col2 as usize + 1);
        let rows = &self.rows[row1 as usize..=row2 as usize];
        // Deo jednog reda je jedno oduzimanje, ali redova može biti m.
        rows.iter().map(|sums| sums[to] - sums[from]).sum()
    }
}
