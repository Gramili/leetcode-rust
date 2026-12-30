//! Zmija je red polja, a sudar se traži prolazom kroz ceo red.
//! Jedan potez je O(k), gde je k dužina zmije.

use std::collections::VecDeque;

pub struct SnakeGame {
    width: i32,
    height: i32,
    // Hrana se pojavljuje ovim redom, uvek samo jedna po jedna.
    food: Vec<Vec<i32>>,
    // Koliko je pojedeno. To je i mesto sledeće hrane u spisku.
    score: usize,
    // Polja zmije kao (red, kolona): glava je napred, rep pozadi.
    body: VecDeque<(i32, i32)>,
}

impl SnakeGame {
    pub fn new(width: i32, height: i32, food: Vec<Vec<i32>>) -> Self {
        SnakeGame {
            width,
            height,
            food,
            score: 0,
            body: VecDeque::from([(0, 0)]),
        }
    }

    pub fn make_a_move(&mut self, direction: String) -> i32 {
        // Gde bi glava stala.
        let (mut row, mut col) = self.body[0];
        match direction.as_str() {
            "U" => row -= 1,
            "D" => row += 1,
            "L" => col -= 1,
            _ => col += 1,
        }
        if row < 0 || row == self.height || col < 0 || col == self.width {
            return -1;
        }
        let next_food = self.food.get(self.score);
        if next_food.is_some_and(|f| f[0] == row && f[1] == col) {
            // Pojedeno: rep ostaje na mestu, i zmija je duža za jedno.
            self.score += 1;
        } else {
            // Rep odlazi pre provere, pa glava sme na njegovo polje.
            self.body.pop_back();
        }
        // Prolaz kroz sva preostala polja.
        if self.body.contains(&(row, col)) {
            return -1;
        }
        self.body.push_front((row, col));
        self.score as i32
    }
}
