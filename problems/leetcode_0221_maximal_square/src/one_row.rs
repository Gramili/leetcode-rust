//! Ista tabela, ali se pamti samo jedan red, koji se prepisuje u mestu.
//! Vreme O(m · n), memorija O(n).

pub fn maximal_square(matrix: Vec<Vec<char>>) -> i32 {
    // Pre upisa je u koloni strana iz prethodnog reda, a posle upisa nova.
    let mut sides = vec![0; matrix[0].len()];
    let mut best = 0;
    for row in &matrix {
        // Levo od prve kolone nema ničega.
        let (mut left, mut corner) = (0, 0);
        for (side, &cell) in sides.iter_mut().zip(row) {
            // Stara vrednost se sačuva pre nego što se pregazi.
            let above = *side;
            let new = if cell == '1' {
                1 + above.min(left).min(corner)
            } else {
                0
            };
            *side = new;
            best = best.max(new);
            // Ono što je sada gore i ovde, sledećoj koloni je ugao i levo.
            corner = above;
            left = new;
        }
    }
    best * best
}
