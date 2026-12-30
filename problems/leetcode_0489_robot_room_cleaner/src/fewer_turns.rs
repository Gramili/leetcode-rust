//! Isti obilazak bez rekurzije: smer se pamti umesto da se vraća, a svaka
//! prepreka se opipa samo jednom. O(p) naredbi, O(p) memorije.

use std::collections::HashMap;

/// Robot kakvog daje LeetCode; na početku gleda nagore.
pub trait Robot {
    /// Korak napred. Ako je ispred prepreka, ostane i vrati false.
    fn r#move(&mut self) -> bool;
    fn turn_left(&mut self);
    fn turn_right(&mut self);
    fn clean(&mut self);
}

pub struct Solution;

impl Solution {
    pub fn clean_room(robot: &mut impl Robot) {
        const STEP: [(i32, i32); 4] = [(-1, 0), (0, 1), (1, 0), (0, -1)];
        // Šta je na kom polju: true je očišćeno, false je prepreka.
        let mut known = HashMap::from([((0, 0), true)]);
        // Koracima kojim smerom se stiglo dovde; povratak ide unazad.
        let mut path: Vec<usize> = Vec::new();
        let (mut r, mut c, mut facing) = (0, 0, 0);
        robot.clean();
        loop {
            // Pravo, desno, levo, nazad, računato od smera ulaska.
            let entry = path.last().copied().unwrap_or(0);
            let fresh = [0, 1, 3, 2]
                .map(|turn| (entry + turn) % 4)
                .into_iter()
                .find(|&d| !known.contains_key(&(r + STEP[d].0, c + STEP[d].1)));
            let to = match (fresh, path.last()) {
                (Some(d), _) => d,
                // Sve oko polja je poznato: nazad, suprotno od ulaska.
                (None, Some(d)) => (d + 2) % 4,
                (None, None) => return,
            };
            // Najkraći okret: 3 udesno je isto što i 1 ulevo.
            match (to + 4 - facing) % 4 {
                0 => {}
                3 => robot.turn_left(),
                times => (0..times).for_each(|_| robot.turn_right()),
            }
            facing = to;
            let next = (r + STEP[to].0, c + STEP[to].1);
            let moved = robot.r#move();
            if moved {
                (r, c) = next;
            }
            if fresh.is_none() {
                path.pop();
                continue;
            }
            known.insert(next, moved);
            if moved {
                robot.clean();
                path.push(to);
            }
        }
    }
}
