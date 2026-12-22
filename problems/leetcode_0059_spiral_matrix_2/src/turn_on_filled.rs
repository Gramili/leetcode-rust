//! Idi pravo i upisuj; kad je sledeće polje popunjeno ili ga nema, skreni.
//! Vreme O(n²), dodatna memorija O(1).

pub fn generate_matrix(n: i32) -> Vec<Vec<i32>> {
    // Pomeraj po redu i koloni: desno, dole, levo, gore.
    const TURNS: [(isize, isize); 4] = [(0, 1), (1, 0), (0, -1), (-1, 0)];

    let size = n as usize;
    // Nula znači da je polje slobodno: upisuju se samo brojevi od 1.
    let mut matrix = vec![vec![0; size]; size];
    let (mut row, mut col, mut turn) = (0, 0, 0);

    for value in 1..=n * n {
        matrix[row][col] = value;

        // Susedno polje u datom smeru, ako postoji i ako je slobodno.
        let ahead = |turn: usize| {
            let (down, right) = TURNS[turn];
            let r = row.checked_add_signed(down)?;
            let c = col.checked_add_signed(right)?;
            (*matrix.get(r)?.get(c)? == 0).then_some((r, c))
        };

        if ahead(turn).is_none() {
            turn = (turn + 1) % 4;
        }
        // Posle poslednjeg broja nema slobodnog polja, pa se ostaje.
        (row, col) = ahead(turn).unwrap_or((row, col));
    }

    matrix
}
