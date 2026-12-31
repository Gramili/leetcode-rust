//! Gomila iz biblioteke: spajanje dopiše manji red iza većeg, pa popravi
//! mesta u nizu.
//! append O(n), push O(log n), pop O(log n), pogled na vrh O(1).

use std::cmp::Reverse;
use std::collections::BinaryHeap;

pub struct Binary<T> {
    /// `Reverse` okreće poređenje, pa je na vrhu najmanji.
    items: BinaryHeap<Reverse<T>>,
}

impl<T: Ord> Binary<T> {
    pub fn new() -> Self {
        Self {
            items: BinaryHeap::new(),
        }
    }

    pub fn push(&mut self, item: T) {
        self.items.push(Reverse(item));
    }

    pub fn peek(&self) -> Option<&T> {
        self.items.peek().map(|Reverse(item)| item)
    }

    /// Sve iz `other` prelazi ovamo, a `other` ostaje prazan.
    pub fn append(&mut self, other: &mut Self) {
        // Mesta u nizu imaju značenje, pa svaki pridošli mora na svoje.
        self.items.append(&mut other.items);
    }

    /// Izvadi najmanji.
    pub fn pop(&mut self) -> Option<T> {
        self.items.pop().map(|Reverse(item)| item)
    }
}

impl<T: Ord> Default for Binary<T> {
    fn default() -> Self {
        Self::new()
    }
}
