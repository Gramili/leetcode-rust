//! Dva spiska oznaka: koji redovi i koje kolone imaju nulu.
//! Vreme O(m · n), dodatna memorija O(m + n).

pub fn set_zeroes(matrix: &mut Vec<Vec<i32>>) {
    let mut zero_rows = vec![false; matrix.len()];
    let mut zero_cols = vec![false; matrix[0].len()];

    // Prvi prolaz samo čita. Tabela se ne menja, pa je svaka nula
    // koja se ovde vidi sigurno bila u ulazu.
    for (row, zero_row) in matrix.iter().zip(&mut zero_rows) {
        let mut has_zero = false;
        for (value, zero_col) in row.iter().zip(&mut zero_cols) {
            // |= samo dodaje oznaku: jednom upisana, ostaje upisana.
            has_zero |= *value == 0;
            *zero_col |= *value == 0;
        }
        *zero_row = has_zero;
    }

    // Drugi prolaz samo piše, po oznakama koje su sada potpune.
    for (row, &zero_row) in matrix.iter_mut().zip(&zero_rows) {
        if zero_row {
            row.fill(0);
            continue;
        }
        for (value, &zero_col) in row.iter_mut().zip(&zero_cols) {
            *value = if zero_col { 0 } else { *value };
        }
    }
}
