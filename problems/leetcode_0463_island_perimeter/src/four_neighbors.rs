//! Za svako polje kopna pogledaj sva četiri suseda; gde nema kopna, tu je
//! jedna stranica ograde.
//! Vreme O(m · n), dodatna memorija O(1).

pub fn island_perimeter(grid: Vec<Vec<i32>>) -> i32 {
    // Van mreže `get` vraća None, a to nije kopno. Ivica zato nema
    // posebnu granu.
    let land = |r: usize, c: usize| {
        let cell = grid.get(r).and_then(|row| row.get(c));
        cell == Some(&1)
    };
    let mut fence = 0;
    for (r, row) in grid.iter().enumerate() {
        for (c, &cell) in row.iter().enumerate() {
            if cell == 1 {
                // Svaki od četiri suseda koji nije kopno doda jedan.
                fence += i32::from(!land(r.wrapping_sub(1), c));
                fence += i32::from(!land(r + 1, c));
                fence += i32::from(!land(r, c.wrapping_sub(1)));
                fence += i32::from(!land(r, c + 1));
            }
        }
    }
    fence
}
