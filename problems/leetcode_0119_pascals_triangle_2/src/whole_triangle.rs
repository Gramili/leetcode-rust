//! Ceo trougao: napravi sve redove do traženog i vrati poslednji.
//! Vreme O(k²), memorija O(k²).

pub fn get_row(row_index: i32) -> Vec<i32> {
    // Red sa indeksom 0 je vrh trougla.
    let mut rows = vec![vec![1]];

    for n in 1..=row_index as usize {
        let above = &rows[n - 1];
        // Na krajevima su jedinice, a svaki unutrašnji broj je zbir dva
        // susedna iz reda iznad.
        let mut row = vec![1; n + 1];
        for j in 1..n {
            row[j] = above[j - 1] + above[j];
        }
        rows.push(row);
    }

    // Svi ostali redovi su bili samo put do ovog i odmah se brišu.
    rows.swap_remove(row_index as usize)
}
