//! Ceo posao je u čitanju: sve se presipa tamo, uzme se čelo, pa nazad.
//! `push` i `empty` su O(1), a `pop` i `peek` su O(n).

pub struct MyQueue {
    // Elementi redom kojim su stigli: čelo reda je na dnu.
    stack: Vec<i32>,
    // Prazan između dva poziva; ovde čelo nakratko izađe na vrh.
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
        self.stack.push(x);
    }

    /// Okreni sve naopako, da dno dođe na vrh.
    fn turn_over(&mut self) {
        while let Some(x) = self.stack.pop() {
            self.helper.push(x);
        }
    }

    /// Vrati sve kako je bilo, da sledeći upis opet ide na vrh.
    fn turn_back(&mut self) {
        while let Some(x) = self.helper.pop() {
            self.stack.push(x);
        }
    }

    pub fn pop(&mut self) -> i32 {
        self.turn_over();
        let front = self.helper.pop().unwrap();
        self.turn_back();
        front
    }

    pub fn peek(&mut self) -> i32 {
        self.turn_over();
        // Samo pogled: čelo ostaje u steku i vraća se sa ostalima.
        let front = *self.helper.last().unwrap();
        self.turn_back();
        front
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
