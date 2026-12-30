//! Ista pretraga u širinu, ali se kuglica stavlja samo na početak deonice
//! svoje boje, ili između dve iste kuglice druge boje.

use std::collections::HashSet;

/// Najmanje kuglica iz ruke kojima se tabla isprazni, ili -1.
pub fn find_min_step(board: String, hand: String) -> i32 {
    /// Ubaci kuglicu na mesto `at`, pa ukloni sve što zbog toga nestaje.
    fn shoot(board: &[u8], at: usize, ball: u8) -> Vec<u8> {
        let mut row = board.to_vec();
        row.insert(at, ball);
        let mut at = at;
        // `at` je uvek u deonici koja se jedina upravo promenila
        while at < row.len() {
            let color = row[at];
            let (mut from, mut to) = (at, at + 1);
            while from > 0 && row[from - 1] == color {
                from -= 1;
            }
            while to < row.len() && row[to] == color {
                to += 1;
            }
            if to - from < 3 {
                break; // premalo istih: ovde se lanac završava
            }
            row.drain(from..to);
            // spoj leve i desne strane; na samom početku nema šta da se spoji
            if from == 0 {
                break;
            }
            at = from - 1;
        }
        row
    }

    /// Vredi li probati ovo mesto. Treći uslov nije dokazan, nego proveren.
    fn worth(row: &[u8], at: usize, ball: u8) -> bool {
        let left = at.checked_sub(1).map(|i| row[i]);
        let right = row.get(at).copied();
        if left == Some(ball) {
            return false; // isto bi se dobilo i na početku te deonice
        }
        // na početku svoje deonice, ili kao pregrada usred tuđeg para
        right == Some(ball) || left.is_some() && left == right
    }

    // Redosled u ruci nije važan, pa se ruka drži uređena.
    let mut hand = hand.into_bytes();
    hand.sort_unstable();
    let start = (board.into_bytes(), hand);
    let mut seen = HashSet::from([start.clone()]);
    let mut level = vec![start];
    let mut used = 0;
    while !level.is_empty() {
        used += 1;
        let mut next = Vec::new();
        for (row, hand) in &level {
            for k in 0..hand.len() {
                if k > 0 && hand[k] == hand[k - 1] {
                    continue; // ista boja je već isprobana
                }
                let mut rest = hand.clone();
                let ball = rest.remove(k);
                for at in 0..=row.len() {
                    if !worth(row, at, ball) {
                        continue;
                    }
                    let after = shoot(row, at, ball);
                    if after.is_empty() {
                        return used; // prvi put na cilju: manje ne može
                    }
                    if rest.is_empty() {
                        continue; // nema više čime da se igra
                    }
                    let state = (after, rest.clone());
                    if !seen.contains(&state) {
                        seen.insert(state.clone());
                        next.push(state);
                    }
                }
            }
        }
        level = next;
    }
    -1
}
