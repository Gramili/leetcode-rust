//! Hod po tabeli: korak po dijagonali, a na ivici promena smera.

/// Smer se ne pamti: parnost zbira r + c ga već određuje.
pub fn find_diagonal_order(mat: Vec<Vec<i32>>) -> Vec<i32> {
    let (rows, cols) = (mat.len(), mat[0].len());
    let mut order = Vec::with_capacity(rows * cols);
    let (mut r, mut c) = (0, 0);
    for _ in 0..rows * cols {
        order.push(mat[r][c]);
        if (r + c) % 2 == 0 {
            // naviše; desna ivica se pita pre gornje, zbog ugla
            if c + 1 == cols {
                r += 1;
            } else if r == 0 {
                c += 1;
            } else {
                (r, c) = (r - 1, c + 1);
            }
        } else if r + 1 == rows {
            // naniže; donja ivica se pita pre leve, opet zbog ugla
            c += 1;
        } else if c == 0 {
            r += 1;
        } else {
            (r, c) = (r + 1, c - 1);
        }
    }
    order
}
