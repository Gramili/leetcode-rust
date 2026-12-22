//! Gruba sila: svako polje, bez korišćenja uređenosti.

/// Vreme O(m · n), dodatna memorija O(1).
pub fn search_matrix(matrix: Vec<Vec<i32>>, target: i32) -> bool {
    matrix.iter().any(|row| row.contains(&target))
}
