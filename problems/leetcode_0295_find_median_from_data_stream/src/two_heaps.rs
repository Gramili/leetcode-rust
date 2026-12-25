//! Dva hipa: manja polovina sa najvećim na vrhu, veća sa najmanjim.
//! add_num O(log n), find_median O(1); memorija O(n).

use std::cmp::Reverse;
use std::collections::BinaryHeap;
use std::mem;

#[derive(Default)]
pub struct MedianFinder {
    // Manja polovina. Ima isto koliko i veća, ili jedan broj više.
    low: BinaryHeap<i32>,
    // Veća polovina. Reverse obrće poređenje: na vrhu je najmanji.
    high: BinaryHeap<Reverse<i32>>,
}

impl MedianFinder {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn add_num(&mut self, num: i32) {
        if self.low.len() == self.high.len() {
            // Raste manja polovina. Ako je novi broj veći od najmanjeg
            // u većoj, on ostaje tamo, a prelazi taj najmanji.
            let moved = match self.high.peek_mut() {
                Some(mut top) if num > top.0 => mem::replace(&mut top.0, num),
                _ => num,
            };
            self.low.push(moved);
        } else {
            // Raste veća polovina, po istom pravilu sa druge strane.
            let moved = match self.low.peek_mut() {
                Some(mut top) if num < *top => mem::replace(&mut *top, num),
                _ => num,
            };
            self.high.push(Reverse(moved));
        }
    }

    pub fn find_median(&self) -> f64 {
        let lower = *self.low.peek().expect("bar jedan broj");
        match self.high.peek() {
            // Iste veličine: sredina je između dva vrha.
            Some(Reverse(upper)) if self.low.len() == self.high.len() => {
                f64::from(lower + upper) / 2.0
            }
            // Manja polovina ima jedan više, i on je u sredini.
            _ => f64::from(lower),
        }
    }
}
