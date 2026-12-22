//! Za svako polje zapiši dužinu niza jedinica ulevo, pa se penji uz kolonu.
//! Vreme O(m² · n), dodatna memorija O(m · n).

pub fn maximal_rectangle(matrix: Vec<Vec<char>>) -> i32 {
    let cols = matrix[0].len();
    let mut best = 0;

    // widths[r][c]: koliko uzastopnih jedinica se završava na polju (r, c).
    let mut widths: Vec<Vec<i32>> = Vec::with_capacity(matrix.len());

    for (bottom, row) in matrix.iter().enumerate() {
        // Dužina raste dok traju jedinice, a nula je vraća na početak.
        let mut run = 0;
        let lengths = row.iter().map(|&cell| {
            run = if cell == '1' { run + 1 } else { 0 };
            run
        });
        widths.push(lengths.collect());

        // Svako polje je donji desni ugao. Red po red naviše, širina je
        // najkraći niz jedinica do tada.
        for col in 0..cols {
            let mut width = widths[bottom][col];
            for (height, line) in (1..).zip(widths.iter().rev()) {
                width = width.min(line[col]);
                // Kroz nulu se ne može dalje naviše.
                if width == 0 {
                    break;
                }
                best = best.max(width * height);
            }
        }
    }
    best
}
