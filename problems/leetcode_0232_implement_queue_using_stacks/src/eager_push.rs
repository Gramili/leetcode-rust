//! Ceo posao je u upisu: novi element se podvuče ispod svih starijih.
//! `push` je O(n), a `pop`, `peek` i `empty` su O(1).

pub struct MyQueue {
    // Čelo reda je na vrhu, najnoviji element na dnu.
    stack: Vec<i32>,
    // Prazan između dva poziva; tu stariji sačekaju da novi legne na dno.
    helper: Vec<i32>,
}

impl MyQueue {
    pub fn new() -> Self {
        MyQueue {
            stack: Vec::new(),
            helper: Vec::new(),
        }
    }

    pub fn push(&mut self, x: i32) {
        // Na dno se stiže samo kroz prazan stek, pa se svi sklanjaju.
        while let Some(older) = self.stack.pop() {
            self.helper.push(older);
        }
        self.stack.push(x);
        // Povratak: drugo presipanje poništi obrtanje prvog, pa su stariji
        // opet istim redom kao pre, samo iznad novog.
        while let Some(older) = self.helper.pop() {
            self.stack.push(older);
        }
    }

    pub fn pop(&mut self) -> i32 {
        self.stack.pop().unwrap()
    }

    pub fn peek(&self) -> i32 {
        *self.stack.last().unwrap()
    }

    pub fn empty(&self) -> bool {
        self.stack.is_empty()
    }
}

impl Default for MyQueue {
    fn default() -> Self {
        Self::new()
    }
}
