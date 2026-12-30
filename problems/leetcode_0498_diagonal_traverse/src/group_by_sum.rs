//! Grupe po zbiru: polja sa istim r + c idu u istu grupu.

/// Tabela se čita red po red, a svaka druga grupa se na kraju obrne.
pub fn find_diagonal_order(mat: Vec<Vec<i32>>) -> Vec<i32> {
    let (rows, cols) = (mat.len(), mat[0].len());
    let mut groups = vec![Vec::new(); rows + cols - 1];
    for (r, row) in mat.iter().enumerate() {
        for (c, &value) in row.iter().enumerate() {
            // u grupu stižu odozgo nadole, jer redovi idu redom
            groups[r + c].push(value);
        }
    }
    let mut order = Vec::with_capacity(rows * cols);
    for (sum, mut group) in groups.into_iter().enumerate() {
        if sum % 2 == 0 {
            // parne dijagonale se čitaju naviše
            group.reverse();
        }
        order.extend(group);
    }
    order
}
