//! Gradi spiralu od sredine: okreni tabelu udesno i dodaj nov gornji red.
//! Vreme O(n³), dodatna memorija O(n²).

pub fn generate_matrix(n: i32) -> Vec<Vec<i32>> {
    let mut matrix: Vec<Vec<i32>> = Vec::new();
    // Brojevi od low naviše su već upisani.
    let mut low = n * n + 1;

    while low > 1 {
        // Posle okretanja udesno red je dugačak koliko je bilo redova.
        let width = matrix.len().max(1) as i32;
        let cols = matrix.first().map_or(0, Vec::len);
        matrix = (0..cols)
            .map(|col| matrix.iter().rev().map(|row| row[col]).collect())
            .collect();

        // Novi gornji red su brojevi neposredno pre već upisanih.
        low -= width;
        matrix.insert(0, (low..low + width).collect());
    }

    matrix
}
