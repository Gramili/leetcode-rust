//! Svi pravougaonici, svaki preko četiri zbira od ugla. Vreme je
//! O(m² · n²), memorija O(m · n).

pub fn max_sum_submatrix(matrix: Vec<Vec<i32>>, k: i32) -> i32 {
    let (rows, cols) = (matrix.len(), matrix[0].len());
    // corner[r][c] je zbir prvih r redova i prvih c kolona.
    let mut corner = vec![vec![0; cols + 1]; rows + 1];
    for (r, row) in matrix.iter().enumerate() {
        let mut line = 0;
        for (c, x) in row.iter().enumerate() {
            line += x;
            corner[r + 1][c + 1] = corner[r][c + 1] + line;
        }
    }
    let mut best = i32::MIN;
    for top in 0..rows {
        for bottom in top + 1..=rows {
            let (above, below) = (&corner[top], &corner[bottom]);
            for left in 0..cols {
                for right in left + 1..=cols {
                    // Isti redovi do desne ivice, manje do leve.
                    let wide = below[right] - above[right];
                    let sum = wide - (below[left] - above[left]);
                    if sum <= k {
                        best = best.max(sum);
                    }
                }
            }
            // Više od granice ne može, pa dalje ne vredi tražiti.
            if best == k {
                return k;
            }
        }
    }
    best
}
