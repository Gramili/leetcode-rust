//! Sva vrata odjednom u red: jedna pretraga u širinu za celu tabelu.

/// Kao da sva vrata imaju zajednički početak, na nula koraka od njih.
pub fn walls_and_gates(rooms: &mut Vec<Vec<i32>>) {
    const EMPTY: i32 = i32::MAX;
    let (rows, cols) = (rooms.len(), rooms[0].len());
    // Tabela u jednom nizu, uokvirena zidom: svako polje ima sva četiri
    // suseda. Kolona ispred reda služi i kao desna ivica reda iznad.
    let width = cols + 1;
    let mut map = vec![-1; (rows + 2) * width];
    // Red čekanja: iz niza se ništa ne briše, samo `head` ide napred.
    let mut queue = Vec::with_capacity(rows * cols);
    let lines = map.chunks_exact_mut(width).skip(1);
    for (row, line) in rooms.iter().zip(lines) {
        line[1..].copy_from_slice(row);
    }
    for (at, &room) in map.iter().enumerate() {
        if room == 0 {
            queue.push(at as u32);
        }
    }
    let mut head = 0;
    while let Some(&at) = queue.get(head) {
        head += 1;
        let at = at as usize;
        let steps = map[at] + 1;
        for next in [at - width, at + width, at - 1, at + 1] {
            // Prvi dolazak je najkraći; upisan broj je i oznaka viđenog.
            if map[next] == EMPTY {
                map[next] = steps;
                queue.push(next as u32);
            }
        }
    }
    // Rezultat se traži u datoj tabeli, pa se okvir skida.
    let lines = map.chunks_exact(width).skip(1);
    for (row, line) in rooms.iter_mut().zip(lines) {
        row.copy_from_slice(&line[1..]);
    }
}
