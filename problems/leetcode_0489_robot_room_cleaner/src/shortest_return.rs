//! Isti redosled otkrivanja, ali se do sledećeg nepoznatog polja ide
//! najmanjim brojem naredbi. O(p) naredbi, a računanja najviše O(p²).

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
        const UNKNOWN: usize = usize::MAX;
        const WALL: usize = usize::MAX - 1;

        // Mapa koju robot crta: broj polja na svakom poznatom mestu.
        let mut ids = HashMap::from([((0, 0), 0)]);
        let mut place = vec![(0, 0)];
        // Za svako polje šta je u kom smeru: broj polja, WALL, UNKNOWN.
        let mut near = vec![[UNKNOWN; 4]];
        // Polja po redu otkrivanja, sa smerom ulaska u njih.
        let mut trail = vec![(0, 0)];
        let (mut at, mut facing) = (0, 0);
        // Za pretragu: iz kog stanja se stiglo, i u kojoj pretrazi.
        // Stanje je jedan broj, 4 · polje + smer.
        let mut from: Vec<(usize, u32)> = vec![(0, 0); 4];
        let (mut round, mut queue, mut plan) = (0, Vec::new(), Vec::new());
        robot.clean();
        while let Some(&(cell, entry)) = trail.last() {
            // Cilj je poslednje otkriveno polje oko kog još ima nepoznatog.
            let Some(to) = [0, 1, 3, 2]
                .map(|turn| (entry + turn) % 4)
                .into_iter()
                .find(|&d| near[cell][d] == UNKNOWN)
            else {
                trail.pop();
                continue;
            };
            // Pretraga u širinu od cilja unazad, do sadašnjeg stanja.
            // Zato se putanja posle čita pravo, od robota ka cilju.
            let (here, goal) = (at * 4 + facing, cell * 4 + to);
            round += 1;
            from[goal] = (goal, round);
            queue.clear();
            queue.push(goal);
            let mut head = 0;
            while from[here].1 != round {
                let state = queue[head];
                head += 1;
                let (spot, way) = (state / 4, state % 4);
                let behind = near[spot][(way + 2) % 4];
                let right = spot * 4 + (way + 1) % 4;
                let left = spot * 4 + (way + 3) % 4;
                let back = if behind < WALL {
                    behind * 4 + way
                } else {
                    state
                };
                for before in [back, right, left] {
                    if from[before].1 != round {
                        from[before] = (state, round);
                        queue.push(before);
                    }
                }
            }
            plan.clear();
            let mut state = here;
            while state != goal {
                state = from[state].0;
                plan.push(state);
            }
            for &state in &plan {
                match (state % 4 + 4 - facing) % 4 {
                    // Smer isti, dakle promenilo se polje.
                    0 => _ = robot.r#move(),
                    1 => robot.turn_right(),
                    _ => robot.turn_left(),
                }
                (at, facing) = (state / 4, state % 4);
            }
            // Korak u nepoznato. Novo polje dobija sledeći broj.
            let next = (place[at].0 + STEP[to].0, place[at].1 + STEP[to].1);
            let moved = robot.r#move();
            let id = if moved { place.len() } else { WALL };
            ids.insert(next, id);
            // Upiši ga svim poznatim susedima, i njih u njega.
            let mut around = [UNKNOWN; 4];
            for (d, step) in STEP.iter().enumerate() {
                if let Some(&other) = ids.get(&(next.0 + step.0, next.1 + step.1)) {
                    around[d] = other;
                    if other < WALL {
                        near[other][(d + 2) % 4] = id;
                    }
                }
            }
            if moved {
                robot.clean();
                at = id;
                place.push(next);
                near.push(around);
                trail.push((id, to));
                from.extend([(0, 0); 4]);
            }
        }
    }
}
