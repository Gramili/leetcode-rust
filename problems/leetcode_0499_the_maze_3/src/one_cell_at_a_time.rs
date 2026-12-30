//! Obična pretraga u širinu u kojoj je korak jedno polje, a ne celo
//! kotrljanje. Red je uvek uređen po (dužina, zapis), bez poređenja.

use std::collections::VecDeque;

pub fn find_shortest_way(maze: Vec<Vec<i32>>, ball: Vec<i32>, hole: Vec<i32>) -> String {
    // Bitovi 0 do 3: preko polja je već prešla, ili sa njega krenula,
    // kuglica u tom smeru.
    const WALL: u8 = 1 << 4;
    // Tabela u jednom nizu, uokvirena zidom; po polju jedan bajt.
    let width = maze[0].len() + 1;
    let mut marks = vec![WALL; (maze.len() + 2) * width];
    for (r, row) in maze.iter().enumerate() {
        for (c, &cell) in row.iter().enumerate() {
            marks[(r + 1) * width + c + 1] = if cell == 1 { WALL } else { 0 };
        }
    }
    let place = |p: &[i32]| (p[0] as usize + 1) * width + p[1] as usize + 1;
    let (ball, hole) = (place(&ball), place(&hole));
    let down = width as isize;
    // Abecedni red je bitan: njime kuglice ulaze u red.
    let ways = [(down, 'd'), (-1, 'l'), (1, 'r'), (-down, 'u')];
    // Svako guranje: iz kog je nastalo i u kom smeru. Nulto je polazak.
    let mut pushes = vec![(0, 0)];
    // Kuglice koje se kotrljaju: polje, smer i broj guranja.
    let mut queue = VecDeque::with_capacity(64);
    // Kuglica koja je upravo stala, i guranje koje ju je dovelo.
    let mut stopped = Some((ball, 0));
    loop {
        if let Some((at, push)) = stopped.take() {
            for (way, &(step, _)) in ways.iter().enumerate() {
                let next = at.wrapping_add_signed(step);
                if marks[next] & WALL != 0 || marks[at] & (1 << way) != 0 {
                    continue;
                }
                marks[at] |= 1 << way;
                queue.push_back((at as u32, way as u32, pushes.len() as u32));
                pushes.push((push, way));
            }
        }
        // Prva iz reda se pomeri za jedno polje.
        let Some((from, way, push)) = queue.pop_front() else {
            return "impossible".to_string();
        };
        let step = ways[way as usize].0;
        let at = (from as usize).wrapping_add_signed(step);
        if at == hole {
            // Slova se čitaju unazad, od poslednjeg guranja do polaska.
            let (mut path, mut push) = (Vec::new(), push);
            while push != 0 {
                let (before, way) = pushes[push as usize];
                path.push(ways[way].1);
                push = before;
            }
            return path.into_iter().rev().collect();
        }
        if marks[at.wrapping_add_signed(step)] & WALL != 0 {
            stopped = Some((at, push));
        } else if marks[at] & (1 << way) == 0 {
            // Nastavlja, osim ako je ovuda istim smerom već neko prošao.
            marks[at] |= 1 << way;
            queue.push_back((at as u32, way, push));
        }
    }
}
