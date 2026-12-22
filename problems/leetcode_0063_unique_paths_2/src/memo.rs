//! Rekurzija sa pamćenjem: odgovor za svako polje se računa samo jednom.
//! Vreme O(m · n), memorija O(m · n).

pub fn unique_paths_with_obstacles(grid: Vec<Vec<i32>>) -> i32 {
    /// Broj puteva od polja (row, col) do donjeg desnog ugla.
    fn paths(row: usize, col: usize, memo: &mut [Vec<Option<i32>>]) -> i32 {
        // Van tabele: ovuda se do cilja ne stiže.
        if row == memo.len() || col == memo[0].len() {
            return 0;
        }
        // Poznat odgovor: prepreka, cilj ili polje na kom smo već bili.
        if let Some(ways) = memo[row][col] {
            return ways;
        }
        let down = paths(row + 1, col, memo);
        let right = paths(row, col + 1, memo);
        // Zbir staje u i32: dovde se stiglo od starta, pa svaki put odavde
        // do cilja ulazi i u konačan odgovor, a on je ograničen.
        memo[row][col] = Some(down + right);
        down + right
    }

    // Za prepreku se odgovor zna odmah: nula. Nula je i pravi odgovor za
    // ćorsokak, pa ne sme da znači "nije računato". Za to služi None.
    let mut memo: Vec<Vec<Option<i32>>> = grid
        .iter()
        .map(|line| line.iter().map(|&x| (x == 1).then_some(0)).collect())
        .collect();
    // Cilj: jedan put, onaj koji je upravo stigao. Ako je na njemu
    // prepreka, upisana nula ostaje.
    memo[grid.len() - 1][grid[0].len() - 1].get_or_insert(1);

    paths(0, 0, &mut memo)
}
