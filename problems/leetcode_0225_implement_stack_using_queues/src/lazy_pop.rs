//! Dva reda; upis ide samo na kraj, a skidanje prebacuje sve do poslednjeg.
//! `push`, `top` i `empty` su O(1), `pop` je O(n).

use std::collections::VecDeque;

pub struct MyStack {
    // Elementi redom kojim su stigli: vrh steka je na kraju reda.
    queue: VecDeque<i32>,
    // Prazan između dva poziva; u njega se prebacuje pri skidanju.
    spare: VecDeque<i32>,
    // Kraj reda ne sme da se čita, pa se vrh pamti posebno.
    last: i32,
}

impl MyStack {
    pub fn new() -> Self {
        MyStack {
            queue: VecDeque::new(),
            spare: VecDeque::new(),
            last: 0,
        }
    }

    pub fn push(&mut self, x: i32) {
        self.queue.push_back(x);
        self.last = x;
    }

    pub fn pop(&mut self) -> i32 {
        // Ispred vrha stoje svi stariji. Prebacuju se u drugi red, a
        // poslednji prebačen je novi vrh.
        while self.queue.len() > 1 {
            let older = self.queue.pop_front().unwrap();
            self.last = older;
            self.spare.push_back(older);
        }
        let top = self.queue.pop_front().unwrap();
        // Prvi red je sada prazan, pa redovi menjaju uloge.
        std::mem::swap(&mut self.queue, &mut self.spare);
        top
    }

    pub fn top(&self) -> i32 {
        self.last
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
