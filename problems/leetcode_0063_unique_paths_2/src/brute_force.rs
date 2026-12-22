//! Gruba sila: prođi svaki put i prebroj one koji stignu do cilja.
//! Vreme O(2ᵐ⁺ⁿ), memorija O(m + n) za rekurziju.

pub fn unique_paths_with_obstacles(grid: Vec<Vec<i32>>) -> i32 {
    /// Broj puteva od polja (row, col) do donjeg desnog ugla.
    fn paths(grid: &[Vec<i32>], row: usize, col: usize) -> i32 {
        // Van tabele ili na prepreci: ovuda se do cilja ne stiže.
        // get za nepostojeće mesto vraća None, pa je jedna provera dovoljna
        // za obe ivice.
        if grid.get(row).and_then(|line| line.get(col)) != Some(&0) {
            return 0;
        }
        // Cilj je slobodan, što je provereno red iznad: jedan put je gotov.
        if row == grid.len() - 1 && col == grid[0].len() - 1 {
            return 1;
        }
        paths(grid, row + 1, col) + paths(grid, row, col + 1)
    }

    paths(&grid, 0, 0)
}
