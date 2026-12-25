//! Od svake zgrade jedna pretraga u širinu; polja usput sabiraju udaljenosti.
//! Vreme O(m² · n²), memorija O(m · n).

pub fn shortest_distance(grid: Vec<Vec<i32>>) -> i32 {
    // Tabela u jednom nizu, uokvirena preprekom: svako polje ima sva četiri
    // suseda. Kolona ispred reda služi i kao desna ivica reda iznad.
    let width = grid[0].len() + 1;
    let size = (grid.len() + 2) * width;
    // Koliko je zgrada do sada stiglo do polja; -1 je sve što nije prazno.
    let mut reached = vec![-1; size];
    let mut buildings = Vec::new();
    for (r, row) in grid.iter().enumerate() {
        for (c, &cell) in row.iter().enumerate() {
            let at = (r + 1) * width + c + 1;
            match cell {
                0 => reached[at] = 0,
                1 => buildings.push(at),
                _ => {}
            }
        }
    }
    let mut total = vec![0; size];
    let mut queue = Vec::with_capacity(size);
    let mut best = -1;
    for (round, &building) in (0..).zip(&buildings) {
        queue.clear();
        queue.push(building);
        best = i32::MAX;
        let (mut head, mut steps) = (0, 0);
        while head < queue.len() {
            steps += 1;
            // Sve što je sada u redu jednako je daleko od zgrade. Kraj se
            // pamti, jer red raste dok se ovaj sloj obrađuje.
            let end = queue.len();
            while head < end {
                let at = queue[head];
                head += 1;
                for next in [at - width, at + width, at - 1, at + 1] {
                    // Ide se samo kroz polja do kojih su stigle SVE zgrade
                    // pre ove. Ostala ionako ne mogu da budu odgovor.
                    if reached[next] == round {
                        reached[next] += 1;
                        total[next] += steps;
                        best = best.min(total[next]);
                        queue.push(next);
                    }
                }
            }
        }
        if queue.len() == 1 {
            return -1;
        }
    }
    best
}
