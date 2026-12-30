//! Dajkstra: iz gomile izlazi najmanji par (dužina, zapis), pa je prvi
//! izlazak konačan. Svako mesto u gomili nosi ceo svoj zapis.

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
    let ways = [(down, 'd'), (-1, 'l'), (1, 'r'), (-down, 'u')];
    // Najmanja dužina sa kojom je mesto ušlo u gomilu.
    let mut shortest = vec![u32::MAX; wall.len()];
    let mut done = vec![false; wall.len()];
    // Zapis je drugi član ključa: odlučuje samo kad su dužine jednake.
    let mut heap = BinaryHeap::from([Reverse((0, String::new(), ball))]);
    while let Some(Reverse((length, path, from))) = heap.pop() {
        if from == hole {
            return path;
        }
        // Mesto je već izašlo sa boljim parom.
        if done[from] {
            continue;
        }
        done[from] = true;
        for (step, letter) in ways {
            let (mut at, mut total) = (from, length);
            // Kotrlja se do zida, ali rupa zaustavlja i pre njega.
            while at != hole && !wall[at.wrapping_add_signed(step)] {
                at = at.wrapping_add_signed(step);
                total += 1;
            }
            // Jednaka dužina mora da prođe: zapis joj može biti manji.
            if at == from || done[at] || total > shortest[at] {
                continue;
            }
            shortest[at] = total;
            let mut longer = String::with_capacity(path.len() + 1);
            longer.push_str(&path);
            longer.push(letter);
            heap.push(Reverse((total, longer, at)));
        }
    }
    "impossible".to_string()
}
