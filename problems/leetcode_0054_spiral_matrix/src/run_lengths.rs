//! Dužine pravih delova spirale se znaju unapred, pa nema šta da se pita.
//! Vreme O(m · n), dodatna memorija O(1).

pub fn spiral_order(matrix: Vec<Vec<i32>>) -> Vec<i32> {
    // Pomeraj po redu i koloni: desno, dole, levo, gore.
    const TURNS: [(isize, isize); 4] = [(0, 1), (1, 0), (0, -1), (-1, 0)];

    let (rows, cols) = (matrix.len(), matrix[0].len());
    let mut order = Vec::with_capacity(rows * cols);

    // Koliko koraka ima sledeći vodoravni i sledeći uspravni deo.
    // Gornji red uzima celu širinu, a desnoj koloni ugao već fali.
    let mut runs = [cols, rows - 1];
    // Jedno mesto levo od tabele, da prvi korak stane na početak.
    let (mut row, mut col) = (0, -1);

    for turn in (0..4).cycle() {
        let steps = runs[turn % 2];
        if steps == 0 {
            break; // nema više nijednog polja u ovom pravcu
        }
        // Sledeći put je isti pravac kraći za jedno polje.
        runs[turn % 2] -= 1;

        let (down, right) = TURNS[turn];
        for _ in 0..steps {
            row += down;
            col += right;
            order.push(matrix[row as usize][col as usize]);
        }
    }

    order
}
