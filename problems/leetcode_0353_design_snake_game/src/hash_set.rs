//! Red čuva redosled polja, a heš skup odgovara da li je polje zauzeto.
//! Jedan potez je O(1) u proseku, a memorija O(k), k je dužina zmije.

use std::collections::{HashSet, VecDeque};
use std::hash::{BuildHasherDefault, Hasher};

/// Prost heš za jedan broj: pomnoži neparnim, pa spusti gornje bitove
/// dole. Dovoljan je, jer ključeve pravi igra, a ne neko spolja.
#[derive(Default)]
struct Mix(u64);

impl Hasher for Mix {
    fn finish(&self) -> u64 {
        self.0
    }
    fn write(&mut self, _: &[u8]) {
        unreachable!("ključevi su samo u32")
    }
    fn write_u32(&mut self, x: u32) {
        let h = u64::from(x).wrapping_mul(0x9E37_79B9_7F4A_7C15);
        self.0 = h ^ (h >> 29);
    }
}

pub struct SnakeGame {
    width: i32,
    height: i32,
    food: Vec<Vec<i32>>,
    // Koliko je pojedeno, ujedno i mesto sledeće hrane u spisku.
    score: usize,
    // Redosled: glava napred, rep pozadi.
    body: VecDeque<(i32, i32)>,
    // Ista ta polja, bez redosleda, za brzo pitanje da li je zauzeto.
    taken: HashSet<u32, BuildHasherDefault<Mix>>,
}

impl SnakeGame {
    pub fn new(width: i32, height: i32, food: Vec<Vec<i32>>) -> Self {
        // Zmija na početku zauzima samo polje (0, 0), a ono ima broj 0.
        let taken = HashSet::from_iter([0]);
        SnakeGame {
            width,
            height,
            food,
            score: 0,
            body: VecDeque::from([(0, 0)]),
            taken,
        }
    }

    /// Polje kao jedan broj. Najviše ih je 10^8, pa u32 dostaje.
    fn cell(&self, (row, col): (i32, i32)) -> u32 {
        (row * self.width + col) as u32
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
            // Pojedeno: rep ostaje i u redu i u skupu.
            self.score += 1;
        } else if let Some(tail) = self.body.pop_back() {
            // Rep mora da izađe iz skupa pre nego što glava uđe. Obrnuto
            // bi, kad je to isto polje, izbrisalo upravo upisanu glavu.
            self.taken.remove(&self.cell(tail));
        }
        // Upis i provera su jedan poziv: false znači da je već zauzeto.
        if !self.taken.insert(self.cell((row, col))) {
            return -1;
        }
        self.body.push_front((row, col));
        self.score as i32
    }
}
