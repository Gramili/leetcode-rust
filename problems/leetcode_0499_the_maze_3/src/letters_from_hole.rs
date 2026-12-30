//! Dajkstra unazad, od rupe: uz dužinu do rupe svako polje pamti samo
//! prvo slovo najboljeg nastavka. Zapis se na kraju pročita od kuglice.

use std::cmp::Reverse;
use std::collections::BinaryHeap;

pub fn find_shortest_way(maze: Vec<Vec<i32>>, ball: Vec<i32>, hole: Vec<i32>) -> String {
    // Tabela u jednom nizu, uokvirena zidom.
    let width = maze[0].len() + 1;
    let mut wall = vec![true; (maze.len() + 2) * width];
    for (r, row) in maze.iter().enumerate() {
        for (c, &cell) in row.iter().enumerate() {
            wall[(r + 1) * width + c + 1] = cell == 1;
        }
    }
    let place = |p: &[i32]| (p[0] as usize + 1) * width + p[1] as usize + 1;
    let (ball, hole) = (place(&ball), place(&hole));
    let down = width as isize;
    // Smer je mesto u ovom nizu; redosled je abecedni.
    let ways = [(down, 'd'), (-1, 'l'), (1, 'r'), (-down, 'u')];
    // Za svako polje: dužina do rupe i smer prvog guranja.
    let mut best = vec![(u32::MAX, 0); wall.len()];
    best[hole] = (0, 0);
    let mut heap = BinaryHeap::from([Reverse((0, hole))]);
    while let Some(Reverse((length, at))) = heap.pop() {
        if at == ball {
            break;
        }
        // Zastareo unos: polje je već obrađeno sa manjom dužinom.
        if length > best[at].0 {
            continue;
        }
        for (way, &(step, _)) in ways.iter().enumerate() {
            // Ovim smerom se na polju staje samo ako je iza njega zid.
            if at != hole && !wall[at.wrapping_add_signed(step)] {
                continue;
            }
            // Unazad: sa svakog od ovih polja se dokotrlja baš dovde.
            let (mut from, mut total) = (at, length);
            loop {
                from = from.wrapping_add_signed(-step);
                if wall[from] || from == hole {
                    break;
                }
                total += 1;
                if total < best[from].0 {
                    heap.push(Reverse((total, from)));
                }
                // Kod iste dužine ostaje slovo koje je ranije u abecedi.
                best[from] = best[from].min((total, way));
            }
        }
    }
    if best[ball].0 == u32::MAX {
        return "impossible".to_string();
    }
    // Od kuglice napred: slovo, kotrljanje, slovo, kotrljanje.
    let (mut path, mut at) = (String::new(), ball);
    while at != hole {
        let (step, letter) = ways[best[at].1];
        path.push(letter);
        while at != hole && !wall[at.wrapping_add_signed(step)] {
            at = at.wrapping_add_signed(step);
        }
    }
    path
}
