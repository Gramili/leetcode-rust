//! Red u redu: svaki red ima vrh, a iza njega ceo prethodni red. Sve je
//! O(1), ali redova ima koliko i elemenata, a zadatak dozvoljava dva.

use std::collections::VecDeque;

enum Item {
    Value(i32),
    // Ceo stek kakav je bio pre ovog upisa.
    Below(VecDeque<Item>),
}

pub struct MyStack {
    // Prazan, ili tačno dva elementa: vrh, pa sve ispod njega.
    queue: VecDeque<Item>,
}

impl MyStack {
    pub fn new() -> Self {
        MyStack {
            queue: VecDeque::new(),
        }
    }

    pub fn push(&mut self, x: i32) {
        // Dosadašnji red se ne dira, nego postaje jedan element novog.
        let below = std::mem::take(&mut self.queue);
        self.queue.push_back(Item::Value(x));
        self.queue.push_back(Item::Below(below));
    }

    pub fn pop(&mut self) -> i32 {
        match (self.queue.pop_front(), self.queue.pop_front()) {
            (Some(Item::Value(x)), Some(Item::Below(below))) => {
                self.queue = below;
                x
            }
            _ => unreachable!("zadatak ne skida sa praznog steka"),
        }
    }

    pub fn top(&self) -> i32 {
        match self.queue.front() {
            Some(Item::Value(x)) => *x,
            _ => unreachable!("zadatak ne čita vrh praznog steka"),
        }
    }

    pub fn empty(&self) -> bool {
        self.queue.is_empty()
    }
}

/// Bez ovoga bi brisanje išlo rekurzivno, red u redu, i kod dubokog steka
/// prepunilo stack poziva. Ovako se skida sloj po sloj.
impl Drop for MyStack {
    fn drop(&mut self) {
        while !self.empty() {
            self.pop();
        }
    }
}

impl Default for MyStack {
    fn default() -> Self {
        Self::new()
    }
}
