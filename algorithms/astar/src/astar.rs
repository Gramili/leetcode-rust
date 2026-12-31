//! A*: Dijkstra koji plaćenom dodaje i najmanje što još preostaje.
//! Vreme O(n log n), memorija O(n), gde je n broj polja.

use std::cmp::Reverse;
use std::collections::BinaryHeap;

/// Mesto na mapi: red i kolona.
pub type Cell = (usize, usize);
/// Najmanja cena i broj završenih polja, ili None ako puta nema.
pub type Found = Option<(u32, usize)>;

/// `map[r][c]` je cena ulaska na polje, a 0 je zid.
pub fn cheapest(map: &[Vec<u32>], start: Cell, goal: Cell) -> Found {
    let cols = map[0].len();
    // Najmanje što preostaje: toliko koraka, a svaki košta bar 1.
    let guess = |(r, c): Cell| {
        let steps = r.abs_diff(goal.0) + c.abs_diff(goal.1);
        steps as u32
    };
    let mut cost = vec![None; map.len() * cols];
    let mut done = vec![false; map.len() * cols];
    let mut finished = 0;
    cost[start.0 * cols + start.1] = Some(0);
    // Prvo zbir f = g + h. Kad je zbir isti, h na drugom mestu daje
    // prednost polju koje je bliže cilju.
    let h = guess(start);
    let mut heap = BinaryHeap::from([Reverse((h, h, start))]);
    while let Some(Reverse((f, h, at))) = heap.pop() {
        let (r, c) = at;
        // Zastareo unos: polje je već završeno jeftinijim putem.
        if done[r * cols + c] {
            continue;
        }
        done[r * cols + c] = true;
        finished += 1;
        // Kod cilja je h nula, pa je zbir baš cena puta.
        if at == goal {
            return Some((f, finished));
        }
        // Plaćeno do ovog polja se dobija iz zbira.
        let g = f - h;
        for next in [
            (r.wrapping_sub(1), c),
            (r + 1, c),
            (r, c.wrapping_sub(1)),
            (r, c + 1),
        ] {
            let price = map.get(next.0).and_then(|row| row.get(next.1));
            let Some(&price) = price.filter(|&&p| p > 0) else {
                continue;
            };
            let known = &mut cost[next.0 * cols + next.1];
            // Poredi se samo plaćeno: h istog polja je uvek isti.
            if known.is_none_or(|old| g + price < old) {
                *known = Some(g + price);
                let h = guess(next);
                heap.push(Reverse((g + price + h, h, next)));
            }
        }
    }
    None
}
