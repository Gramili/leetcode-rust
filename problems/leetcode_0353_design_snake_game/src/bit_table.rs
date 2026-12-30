//! Red čuva redosled polja, a tabela ima po jedan bit za svako polje.
//! Jedan potez je O(1), a memorija O(m · n), koliko tabla ima polja.

use std::collections::VecDeque;

pub struct SnakeGame {
    width: i32,
    height: i32,
    food: Vec<Vec<i32>>,
    // Koliko je pojedeno, ujedno i mesto sledeće hrane u spisku.
    score: usize,
    // Redosled: glava napred, rep pozadi.
    body: VecDeque<(i32, i32)>,
    // Po jedan bit za svako polje table, 64 bita u jednom broju.
    taken: Vec<u64>,
}

impl SnakeGame {
    pub fn new(width: i32, height: i32, food: Vec<Vec<i32>>) -> Self {
        let cells = width as usize * height as usize;
        let mut taken = vec![0; cells.div_ceil(64)];
        // Zmija na početku zauzima samo polje (0, 0).
        taken[0] = 1;
        SnakeGame {
            width,
            height,
            food,
            score: 0,
            body: VecDeque::from([(0, 0)]),
            taken,
        }
    }

    /// Broj u kom je bit tog polja, i maska koja izdvaja baš njega.
    fn spot(&self, (row, col): (i32, i32)) -> (usize, u64) {
        let cell = row as usize * self.width as usize + col as usize;
        (cell / 64, 1 << (cell % 64))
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
        // Ovo mora pre računanja mesta u tabeli: kolona -1 bi pogodila
        // poslednje polje prethodnog reda.
        if row < 0 || row == self.height || col < 0 || col == self.width {
            return -1;
        }
        let next_food = self.food.get(self.score);
        if next_food.is_some_and(|f| f[0] == row && f[1] == col) {
            // Pojedeno: rep ostaje i u redu i u tabeli.
            self.score += 1;
        } else if let Some(tail) = self.body.pop_back() {
            // Rep se briše pre provere, pa glava sme na njegovo polje.
            let (word, bit) = self.spot(tail);
            self.taken[word] &= !bit;
        }
        let (word, bit) = self.spot((row, col));
        if self.taken[word] & bit != 0 {
            return -1;
        }
        self.taken[word] |= bit;
        self.body.push_front((row, col));
        self.score as i32
    }
}
