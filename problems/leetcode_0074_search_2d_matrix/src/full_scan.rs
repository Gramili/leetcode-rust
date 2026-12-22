//! Pogledaj svako polje, red po red.
//! Vreme O(m · n), dodatna memorija O(1).

pub fn search_matrix(matrix: Vec<Vec<i32>>, target: i32) -> bool {
    // contains ide redom i staje čim nađe broj, a any staje na prvom
    // redu koji ga ima. Uređenost tabele se ovde ne koristi.
    matrix.iter().any(|row| row.contains(&target))
}
