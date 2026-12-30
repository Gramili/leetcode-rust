//! Obilazak u dubinu, a posle svakog polja povratak u isto polje i isti
//! smer. 2(p − 1) uspešnih koraka i 8p − 4 okreta za p polja.

use std::collections::HashSet;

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
        // Gore, desno, dole, levo: okret udesno je sledeći broj.
        const STEP: [(i32, i32); 4] = [(-1, 0), (0, 1), (1, 0), (0, -1)];

        /// Očisti sve novo do čega se stiže odavde, pa vrati robota u
        /// ovo isto polje, okrenutog kao na početku poziva.
        fn visit(
            robot: &mut impl Robot,
            seen: &mut HashSet<(i32, i32)>,
            (r, c): (i32, i32),
            facing: usize,
        ) {
            robot.clean();
            seen.insert((r, c));
            for turn in 0..4 {
                let to = (facing + turn) % 4;
                let next = (r + STEP[to].0, c + STEP[to].1);
                // Prvo spisak, pa tek onda robot: && preskoči pokret.
                if !seen.contains(&next) && robot.r#move() {
                    visit(robot, seen, next, to);
                    // Pola kruga, korak, pola kruga: isto polje i smer.
                    robot.turn_right();
                    robot.turn_right();
                    robot.r#move();
                    robot.turn_right();
                    robot.turn_right();
                }
                // Četiri ovakva okreta su pun krug.
                robot.turn_right();
            }
        }

        // Pravi položaj nije poznat, pa je polazno polje (0, 0).
        visit(robot, &mut HashSet::new(), (0, 0), 0);
    }
}
