//! Idi pravo dok možeš, a kad naiđeš na zid ili obiđeno polje, skreni.
//! Vreme O(m · n), dodatna memorija O(m · n).

pub fn spiral_order(matrix: Vec<Vec<i32>>) -> Vec<i32> {
    // Pomeraj po redu i koloni: desno, dole, levo, gore.
    const TURNS: [(isize, isize); 4] = [(0, 1), (1, 0), (0, -1), (-1, 0)];

    let (rows, cols) = (matrix.len(), matrix[0].len());
    let mut seen = vec![vec![false; cols]; rows];
    let mut order = Vec::with_capacity(rows * cols);
    let (mut row, mut col, mut turn) = (0, 0, 0);

    loop {
        order.push(matrix[row][col]);
        seen[row][col] = true;

        // Susedno polje u datom smeru. None znači da ga nema, ili da
        // je već obiđeno.
        let ahead = |turn: usize| {
            let (down, right) = TURNS[turn];
            let r = row.checked_add_signed(down)?;
            let c = col.checked_add_signed(right)?;
            let free = !seen.get(r)?.get(c)?;
            free.then_some((r, c))
        };

        // Skretanje je uvek udesno, i dovoljno je jedno.
        if ahead(turn).is_none() {
            turn = (turn + 1) % 4;
        }
        // Ni posle skretanja nema kuda: sve je obiđeno.
        let Some(next) = ahead(turn) else {
            return order;
        };
        (row, col) = next;
    }
}
