//! Tabela u samom ulazu: svako polje postaje najmanji zbir do njega.
//! Vreme O(m · n), dodatna memorija O(1).

pub fn min_path_sum(mut grid: Vec<Vec<i32>>) -> i32 {
    let (rows, cols) = (grid.len(), grid[0].len());

    // Do polja u prvom redu i prvoj koloni vodi samo jedan put, pa tu
    // nema biranja, nego samo sabiranje.
    for col in 1..cols {
        grid[0][col] += grid[0][col - 1];
    }
    for row in 1..rows {
        grid[row][0] += grid[row - 1][0];
    }

    for row in 1..rows {
        for col in 1..cols {
            // Oba suseda su već prepisana najmanjim zbirom do njih.
            let before = grid[row - 1][col].min(grid[row][col - 1]);
            grid[row][col] += before;
        }
    }

    grid[rows - 1][cols - 1]
}
