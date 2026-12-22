//! Odozgo naniže, u samom ulazu: svako polje postaje najmanji zbir do njega.
//! Vreme O(n²), dodatna memorija O(1).

pub fn minimum_total(mut triangle: Vec<Vec<i32>>) -> i32 {
    for row in 1..triangle.len() {
        // Jedan red se čita, a sledeći menja, pa se trougao podeli na dva
        // dela koji se ne preklapaju.
        let (done, rest) = triangle.split_at_mut(row);
        let above = &done[row - 1];
        let line = &mut rest[0];

        // Krajnja polja imaju samo jednog gornjeg suseda.
        line[0] += above[0];
        line[row] += above[row - 1];
        // Sva ostala biraju manji od dva. Parovi suseda iz gornjeg reda
        // idu redom, a poslednje polje za sebe para više nema.
        for (cell, pair) in line[1..].iter_mut().zip(above.windows(2)) {
            *cell += pair[0].min(pair[1]);
        }
    }

    // Put sme da se završi bilo gde na dnu. Ulaz ima bar jedan red.
    let bottom = &triangle[triangle.len() - 1];
    bottom.iter().copied().min().unwrap_or(0)
}
