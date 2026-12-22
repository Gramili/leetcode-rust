//! Jedan red koji se posle svakog upisa okrene, pa je vrh steka uvek na
//! čelu. `push` je O(n), a `pop`, `top` i `empty` su O(1).

use std::collections::VecDeque;

pub struct MyStack {
    // Vrh steka je na čelu, a dno na kraju reda.
    queue: VecDeque<i32>,
}

impl MyStack {
    pub fn new() -> Self {
        MyStack {
            queue: VecDeque::new(),
        }
    }

    pub fn push(&mut self, x: i32) {
        // Koliko ih je bilo pre upisa, toliko ih stoji ispred novog.
        let older = self.queue.len();
        self.queue.push_back(x);
        // Svaki stariji ide sa čela na kraj. Među sobom ostaju istim
        // redom, a novi stiže na čelo.
        for _ in 0..older {
            let front = self.queue.pop_front().unwrap();
            self.queue.push_back(front);
        }
    }

    pub fn pop(&mut self) -> i32 {
        self.queue.pop_front().unwrap()
    }

    pub fn top(&self) -> i32 {
        *self.queue.front().unwrap()
    }

    pub fn empty(&self) -> bool {
        self.queue.is_empty()
    }
}

impl Default for MyStack {
    fn default() -> Self {
        Self::new()
    }
}
