//! Pretraga iz polja koje najviše obećava, dok donja granica ostalih ne
//! postane prevelika. Vreme O(m² · n²), memorija O(m · n).

pub fn shortest_distance(grid: Vec<Vec<i32>>) -> i32 {
    const NEVER: i32 = i32::MAX;

    /// Za svako mesto na pravoj: zbir udaljenosti do svih zgrada.
    fn sums(count: &[i32]) -> Vec<i32> {
        let to = |at: usize| {
            (0..)
                .zip(count)
                .map(move |(i, k)| k * (at as i32 - i).abs())
        };
        (0..count.len()).map(|at| to(at).sum()).collect()
    }

    let width = grid[0].len() + 1;
    let size = (grid.len() + 2) * width;
    // Tabela u jednom nizu, uokvirena preprekom.
    let mut map = vec![2; size];
    let mut by_row = vec![0; grid.len()];
    let mut by_col = vec![0; grid[0].len()];
    for (r, row) in grid.iter().enumerate() {
        for (c, &cell) in row.iter().enumerate() {
            map[(r + 1) * width + c + 1] = cell;
            by_row[r] += i32::from(cell == 1);
            by_col[c] += i32::from(cell == 1);
        }
    }
    let buildings: i32 = by_row.iter().sum();
    // Donja granica: zbir kao da prepreka nema. Pravi je isti ili veći.
    let (by_row, by_col) = (sums(&by_row), sums(&by_col));
    let mut bound = vec![NEVER; size];
    for (r, row) in by_row.iter().enumerate() {
        for (c, col) in by_col.iter().enumerate() {
            let at = (r + 1) * width + c + 1;
            if map[at] == 0 {
                bound[at] = row + col;
            }
        }
    }

    let mut seen = vec![0_u32; size];
    let mut queue = Vec::with_capacity(size);
    let mut best = NEVER;
    for round in 1.. {
        let (low, start) = (0..size).map(|at| (bound[at], at)).min().unwrap();
        // Ni polje koje najviše obećava ne može da bude bolje: kraj.
        if low >= best {
            break;
        }
        // Obična pretraga u širinu iz tog polja, do svih zgrada.
        queue.clear();
        queue.push((start, 0));
        seen[start] = round;
        let (mut head, mut found, mut total) = (0, 0, 0);
        while let Some(&(at, steps)) = queue.get(head) {
            head += 1;
            for next in [at - width, at + width, at - 1, at + 1] {
                if map[next] != 2 && seen[next] != round {
                    seen[next] = round;
                    if map[next] == 1 {
                        found += 1;
                        total += steps + 1;
                    } else {
                        queue.push((next, steps + 1));
                    }
                }
            }
        }
        if found < buildings {
            // Odavde se ne stiže svuda, pa ni iz jednog polja u redu.
            for &(at, _) in &queue {
                bound[at] = NEVER;
            }
            continue;
        }
        best = best.min(total);
        // Polje na d koraka odavde svakoj zgradi je bliže najviše za d.
        for &(at, steps) in &queue {
            bound[at] = bound[at].max(total - buildings * steps);
        }
        bound[start] = NEVER;
    }
    if best == NEVER { -1 } else { best }
}
