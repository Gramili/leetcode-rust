//! Pohlepna pretraga: uvek na polje koje je najbliže cilju, bez obzira na
//! plaćenu cenu. Brza, ali vraća put koji ne mora da bude najjeftiniji.
//! Vreme O(n log n), memorija O(n), gde je n broj polja.

use std::cmp::Reverse;
use std::collections::BinaryHeap;

/// Mesto na mapi: red i kolona.
pub type Cell = (usize, usize);
/// Cena nađenog puta i broj završenih polja, ili None ako puta nema.
pub type Found = Option<(u32, usize)>;

/// `map[r][c]` je cena ulaska na polje, a 0 je zid.
pub fn cheapest(map: &[Vec<u32>], start: Cell, goal: Cell) -> Found {
    let cols = map[0].len();
    // Koliko koraka deli polje od cilja kad zidova ne bi bilo.
    let guess = |(r, c): Cell| r.abs_diff(goal.0) + c.abs_diff(goal.1);
    let mut seen = vec![false; map.len() * cols];
    let mut finished = 0;
    // U gomili je napred samo procena. Cena se nosi uz polje, ali ne
    // odlučuje ko je sledeći.
    let mut heap = BinaryHeap::from([Reverse((guess(start), start, 0))]);
    seen[start.0 * cols + start.1] = true;
    while let Some(Reverse((_, at, g))) = heap.pop() {
        finished += 1;
        if at == goal {
            return Some((g, finished));
        }
        let (r, c) = at;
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
            // Prvi nađen put do polja ostaje, i kad postoji jeftiniji.
            if !seen[next.0 * cols + next.1] {
                seen[next.0 * cols + next.1] = true;
                heap.push(Reverse((guess(next), next, g + price)));
            }
        }
    }
    None
}
