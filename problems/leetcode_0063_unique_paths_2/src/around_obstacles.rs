//! Oduzimanje: svi putevi, manje oni koji udaraju u neku prepreku.
//! Vreme O(m² · n²) kad je prepreka mnogo, memorija O(m · n).

pub fn unique_paths_with_obstacles(grid: Vec<Vec<i32>>) -> i32 {
    let (rows, cols) = (grid.len(), grid[0].len());
    if grid[0][0] == 1 || grid[rows - 1][cols - 1] == 1 {
        return 0;
    }

    // Paskalov trougao: choose[a][b] puteva ima a koraka, od kojih je b
    // nadole. Brojevi su ogromni, pa se čuvaju samo poslednja 32 bita.
    let mut choose = vec![vec![1_u32; rows]; rows + cols - 1];
    for steps in 1..choose.len() {
        for down in 1..rows.min(steps) {
            let last_down = choose[steps - 1][down - 1];
            let last_right = choose[steps - 1][down];
            choose[steps][down] = last_down.wrapping_add(last_right);
        }
    }
    let free = |down: usize, right: usize| choose[down + right][down];

    // Prepreke red po red, sleva nadesno, a na kraju cilj. Svaka prepreka
    // kroz koju se može stići do neke druge stoji na spisku pre nje.
    let mut points: Vec<(usize, usize, u32)> = Vec::new();
    for (r, line) in grid.iter().enumerate() {
        for (c, &cell) in line.iter().enumerate() {
            if cell == 0 && (r, c) != (rows - 1, cols - 1) {
                continue;
            }
            // Svi putevi dovde, kao da drugih prepreka nema...
            let mut clean = free(r, c);
            for &(pr, pc, before) in &points {
                if pc <= c {
                    // ...manje oni kojima je (pr, pc) prva prepreka.
                    let through = before.wrapping_mul(free(r - pr, c - pc));
                    clean = clean.wrapping_sub(through);
                }
            }
            points.push((r, c, clean));
        }
    }

    // Poslednji je cilj. Pravi odgovor staje u 32 bita, pa je tačan.
    points[points.len() - 1].2 as i32
}
