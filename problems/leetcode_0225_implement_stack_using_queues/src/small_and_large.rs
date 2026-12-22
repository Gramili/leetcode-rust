//! Dva reda, oba sa vrhom na čelu: okreće se samo mali, a kad poraste
//! preko korena velikog, spoje se. `push` je O(√n) u proseku, ostalo O(1).

use std::collections::VecDeque;

pub struct MyStack {
    // Najnoviji elementi, vrh na čelu. Samo se ovaj red okreće.
    small: VecDeque<i32>,
    // Svi stariji, takođe od vrha ka dnu.
    large: VecDeque<i32>,
}

impl MyStack {
    pub fn new() -> Self {
        MyStack {
            small: VecDeque::new(),
            large: VecDeque::new(),
        }
    }

    pub fn push(&mut self, x: i32) {
        // Novi dolazi na čelo malog reda.
        let newer = self.small.len();
        self.small.push_back(x);
        for _ in 0..newer {
            let front = self.small.pop_front().unwrap();
            self.small.push_back(front);
        }
        // Prerastao je koren velikog: stariji se nadovežu iza njega, i
        // spojeni red postaje veliki. Mali kreće od nule.
        if self.small.len() * self.small.len() > self.large.len() {
            while let Some(older) = self.large.pop_front() {
                self.small.push_back(older);
            }
            std::mem::swap(&mut self.small, &mut self.large);
        }
    }

    pub fn pop(&mut self) -> i32 {
        // Dok u malom ima nečega, vrh je tamo.
        let newest = self.small.pop_front();
        newest.unwrap_or_else(|| self.large.pop_front().unwrap())
    }

    pub fn top(&self) -> i32 {
        *self.small.front().or(self.large.front()).unwrap()
    }

    pub fn empty(&self) -> bool {
        self.small.is_empty() && self.large.is_empty()
    }
}

impl Default for MyStack {
    fn default() -> Self {
        Self::new()
    }
}
