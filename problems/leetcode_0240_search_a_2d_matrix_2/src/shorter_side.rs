//! Binarna pretraga posebno u svakom redu, ili u svakoj koloni: uvek duž
//! dugačke strane, da pretraga bude što manje.

/// Vreme O(min(m, n) · log max(m, n)), dodatna memorija O(1).
pub fn search_matrix(matrix: Vec<Vec<i32>>, target: i32) -> bool {
    let (rows, columns) = (matrix.len(), matrix[0].len());
    if rows <= columns {
        // Redovi su duži: polovi svaki red.
        return matrix.iter().any(|row| row.binary_search(&target).is_ok());
    }
    // Kolone su duže: polovi svaku kolonu.
    (0..columns).any(|c| {
        // Prvi red u kom broj iz ove kolone nije manji od traženog.
        let at = matrix.partition_point(|row| row[c] < target);
        matrix.get(at).is_some_and(|row| row[c] == target)
    })
}
