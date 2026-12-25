//! U svakom redu posebno, zbirovi od početka do svake kolone.
//! Izmena O(n), zbir O(m); memorija O(m · n).

pub struct NumMatrix {
    // before[r][c] je zbir prvih c brojeva u redu r.
    before: Vec<Vec<i32>>,
}

impl NumMatrix {
    pub fn new(matrix: Vec<Vec<i32>>) -> Self {
        let mut before = Vec::with_capacity(matrix.len());
        for row in matrix {
            let mut total = 0;
            // Nula na početku: pre prve kolone nema ničega.
            let mut sums = vec![total];
            for x in row {
                total += x;
                sums.push(total);
            }
            before.push(sums);
        }
        NumMatrix { before }
    }

    pub fn update(&mut self, row: i32, col: i32, val: i32) {
        let (sums, c) = (&mut self.before[row as usize], col as usize);
        // Stara vrednost su dva susedna zbira u istom redu.
        let delta = val - (sums[c + 1] - sums[c]);
        // Menja se samo taj red, i to od te kolone nadesno.
        for sum in &mut sums[c + 1..] {
            *sum += delta;
        }
    }

    /// Zbir pravougaonika; oba zadata ugla mu pripadaju.
    pub fn sum_region(&self, row1: i32, col1: i32, row2: i32, col2: i32) -> i32 {
        let (left, right) = (col1 as usize, col2 as usize + 1);
        self.before[row1 as usize..=row2 as usize]
            .iter()
            // Iz svakog reda jedno oduzimanje, ma koliko kolona bilo.
            .map(|sums| sums[right] - sums[left])
            .sum()
    }
}
