//! Samo živa polja, u skupu: svako javi susedima da je tu.

use std::collections::{HashMap, HashSet};

/// Tabla se pročita u skup, a posle koraka se iz skupa ponovo upiše.
pub fn game_of_life(board: &mut Vec<Vec<i32>>) {
    type Cell = (i32, i32);

    /// Jedan korak na tabli bez ivica; koordinate smeju u minus.
    fn step(alive: &HashSet<Cell>) -> HashSet<Cell> {
        let mut around: HashMap<Cell, u8> = HashMap::new();
        for &(r, c) in alive {
            for y in r - 1..=r + 1 {
                for x in c - 1..=c + 1 {
                    if (y, x) != (r, c) {
                        *around.entry((y, x)).or_insert(0) += 1;
                    }
                }
            }
        }
        // Polje bez živog suseda nije ni u mapi, a ono ionako ne živi.
        around
            .into_iter()
            .filter(|(cell, n)| *n == 3 || *n == 2 && alive.contains(cell))
            .map(|(cell, _)| cell)
            .collect()
    }

    let mut alive = HashSet::new();
    for (r, row) in board.iter_mut().enumerate() {
        for (c, cell) in row.iter_mut().enumerate() {
            if *cell == 1 {
                alive.insert((r as i32, c as i32));
                *cell = 0;
            }
        }
    }
    for (r, c) in step(&alive) {
        // Van table može nešto da se rodi, ali ova tabla tamo nema polja.
        let (Ok(r), Ok(c)) = (usize::try_from(r), usize::try_from(c)) else {
            continue;
        };
        if let Some(cell) = board.get_mut(r).and_then(|row| row.get_mut(c)) {
            *cell = 1;
        }
    }
}
