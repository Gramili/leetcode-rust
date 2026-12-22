//! Gruba sila: prođi svaki put i uzmi najmanji zbir.
//! Vreme O(2ᵐ⁺ⁿ), memorija O(m + n) za rekurziju.

pub fn min_path_sum(grid: Vec<Vec<i32>>) -> i32 {
    /// Najmanji zbir od polja (row, col) do cilja, sa oba kraja.
    fn best(grid: &[Vec<i32>], row: usize, col: usize) -> i32 {
        let can_down = row + 1 < grid.len();
        let can_right = col + 1 < grid[0].len();
        let rest = match (can_down, can_right) {
            // Cilj: dalje se ne ide.
            (false, false) => 0,
            // Donja ili desna ivica: samo jedan smer postoji.
            (true, false) => best(grid, row + 1, col),
            (false, true) => best(grid, row, col + 1),
            // Oba smera se isprobaju do kraja, pa se uzme jeftiniji.
            (true, true) => {
                let down = best(grid, row + 1, col);
                let right = best(grid, row, col + 1);
                down.min(right)
            }
        };
        grid[row][col] + rest
    }

    best(&grid, 0, 0)
}
