//! Gruba sila: svako polje je gornji levi ugao, a pravougaonik raste nadole.
//! Vreme O(m² · n²), dodatna memorija O(1).

pub fn maximal_rectangle(matrix: Vec<Vec<char>>) -> i32 {
    let (rows, cols) = (matrix.len(), matrix[0].len());
    let mut best = 0;

    for top in 0..rows {
        for left in 0..cols {
            // Koliko kolona još može da se koristi. Na početku sve desno od
            // ugla, a svaki sledeći red širinu može samo da smanji.
            let mut width = cols - left;

            for (height, row) in (1..).zip(&matrix[top..]) {
                // U novom redu se broje uzastopne jedinice od leve ivice,
                // ali ne dalje od dosadašnje širine.
                width = row[left..left + width]
                    .iter()
                    .take_while(|&&cell| cell == '1')
                    .count();

                // Leva kolona ima nulu, pa niži pravougaonik ne postoji.
                if width == 0 {
                    break;
                }
                best = best.max(width * height);
            }
        }
    }
    best as i32
}
