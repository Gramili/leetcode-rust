//! Red i tekući zbir: nov broj uđe na kraj, najstariji izađe sa početka.
//! Jedan poziv je O(1), a memorija O(k).

use std::collections::VecDeque;

pub struct MovingAverage {
    // Širina prozora, k.
    size: usize,
    // Samo brojevi koji su trenutno u prozoru, najstariji napred.
    window: VecDeque<i32>,
    // Njihov zbir. Ceo broj, pa se ništa ne zaokružuje.
    sum: i64,
}

impl MovingAverage {
    pub fn new(size: i32) -> Self {
        let size = size as usize;
        MovingAverage {
            size,
            window: VecDeque::with_capacity(size),
            sum: 0,
        }
    }

    pub fn next(&mut self, val: i32) -> f64 {
        // Pun prozor prvo oslobodi mesto, pa red nikad ne pređe širinu.
        if self.window.len() == self.size {
            let oldest = self.window.pop_front().expect("size je bar 1");
            self.sum -= i64::from(oldest);
        }
        self.window.push_back(val);
        self.sum += i64::from(val);
        self.sum as f64 / self.window.len() as f64
    }
}
