//! Nova matrica: svaki broj se prepiše pravo na svoje mesto.
//! Vreme O(n²), dodatna memorija O(n²).

pub fn rotate(matrix: &mut Vec<Vec<i32>>) {
    let n = matrix.len();
    let mut rotated = vec![vec![0; n]; n];

    for (row, line) in matrix.iter().enumerate() {
        for (col, &value) in line.iter().enumerate() {
            // Prvi red postaje poslednja kolona, drugi pretposlednja.
            rotated[col][n - 1 - row] = value;
        }
    }

    // Nova matrica zauzima mesto stare, a stara se oslobađa.
    *matrix = rotated;
}
