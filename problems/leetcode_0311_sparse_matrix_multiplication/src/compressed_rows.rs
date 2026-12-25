//! Sažeti redovi: od druge tabele se zapišu samo brojevi koji nisu nula.

/// Parovi (kolona, broj) stoje redom; `starts` kaže gde koji red počinje.
pub fn multiply(mat1: Vec<Vec<i32>>, mat2: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    let mut entries = Vec::new();
    let mut starts = vec![0];
    for row in &mat2 {
        for (col, &b) in row.iter().enumerate() {
            if b != 0 {
                entries.push((col, b));
            }
        }
        // kraj ovog reda je ujedno početak sledećeg
        starts.push(entries.len());
    }

    let mut result = vec![vec![0; mat2[0].len()]; mat1.len()];
    for (row, sums) in mat1.iter().zip(&mut result) {
        for (k, &a) in row.iter().enumerate() {
            if a == 0 {
                continue;
            }
            // samo popunjena mesta k-tog reda; prazan red je prazan isečak
            for &(col, b) in &entries[starts[k]..starts[k + 1]] {
                sums[col] += a * b;
            }
        }
    }
    result
}
