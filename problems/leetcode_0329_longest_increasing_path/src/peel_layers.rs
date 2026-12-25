//! Skidanje slojeva: prvo sva polja bez manjeg suseda, pa ona kojima su
//! time svi manji skinuti, i tako dalje. Slojeva je koliko i najduži put.
//! Vreme O(m · n); memorija O(m · n), bez rekurzije.

pub fn longest_increasing_path(matrix: Vec<Vec<i32>>) -> i32 {
    // Okvir od -1, manji od svakog broja, da provera ivice ne treba.
    let (rows, cols) = (matrix.len(), matrix[0].len());
    let width = cols + 2;
    let mut value = vec![-1; (rows + 2) * width];
    for (r, row) in matrix.iter().enumerate() {
        let start = (r + 1) * width + 1;
        value[start..start + cols].copy_from_slice(row);
    }
    let around = |at: usize| [at - width, at - 1, at + 1, at + width];

    // Za svako polje: koliko manjih suseda još nije skinuto.
    let mut waits = vec![0_u8; value.len()];
    // Skinuta polja, sloj za slojem. Svako uđe jednom, pa mesta ima.
    let mut order = Vec::with_capacity(rows * cols);
    for r in 1..=rows {
        for at in r * width + 1..=r * width + cols {
            for to in around(at) {
                // Okvir nije polje, pa se ne čeka.
                let smaller = value[to] >= 0 && value[to] < value[at];
                waits[at] += u8::from(smaller);
            }
            if waits[at] == 0 {
                order.push(at);
            }
        }
    }

    let (mut layers, mut start) = (0, 0);
    while start < order.len() {
        // Sve što je dosad upisano, a nije obrađeno, čini jedan sloj.
        let end = order.len();
        layers += 1;
        for i in start..end {
            let at = order[i];
            for to in around(at) {
                if value[to] > value[at] {
                    waits[to] -= 1;
                    // Skinut je i poslednji manji: to je sledeći sloj.
                    if waits[to] == 0 {
                        order.push(to);
                    }
                }
            }
        }
        start = end;
    }
    layers
}
