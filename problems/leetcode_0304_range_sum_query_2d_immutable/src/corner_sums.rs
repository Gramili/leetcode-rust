//! Zbir svakog pravougaonika od gornjeg levog ugla tabele.
//! Priprema O(m · n), pitanje O(1); memorija O(m · n).

pub struct NumMatrix {
    // Tabela (m + 1) × (n + 1), red za redom u jednom nizu. Na mestu
    // (r, c) je zbir prvih r redova i prvih c kolona.
    sums: Vec<i32>,
    width: usize,
}

impl NumMatrix {
    pub fn new(matrix: Vec<Vec<i32>>) -> Self {
        let width = matrix.first().map_or(0, Vec::len) + 1;
        // Prvi red i prva kolona ostaju nule: nula redova, nula kolona.
        let mut sums = vec![0; (matrix.len() + 1) * width];
        for (r, row) in matrix.iter().enumerate() {
            // Gotovi redovi se čitaju, a ispod njih se piše sledeći.
            let (done, rest) = sums.split_at_mut((r + 1) * width);
            let above = &done[r * width + 1..];
            let mut line = 0;
            for ((slot, x), up) in rest[1..].iter_mut().zip(row).zip(above) {
                // Ovaj red dovde, i sve iznad njega do iste kolone.
                line += x;
                *slot = up + line;
            }
        }
        NumMatrix { sums, width }
    }

    pub fn sum_region(&self, row1: i32, col1: i32, row2: i32, col2: i32) -> i32 {
        let at = |r: usize, c: usize| self.sums[r * self.width + c];
        let (top, left) = (row1 as usize, col1 as usize);
        // Granica je iza poslednjeg reda i iza poslednje kolone.
        let (bottom, right) = (row2 as usize + 1, col2 as usize + 1);
        // Višak iznad i višak levo; ugao je oduzet dvaput, pa se vraća.
        at(bottom, right) - at(top, right) - at(bottom, left) + at(top, left)
    }
}
