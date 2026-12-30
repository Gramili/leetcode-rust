//! Red parova (sekunda, broj pogodaka) i tekući zbir. Jedan poziv je O(1)
//! u proseku, a memorija O(w): u prozoru od w sekundi je najviše w parova,
//! ma koliko pogodaka bilo.

use std::collections::VecDeque;

#[derive(Default)]
pub struct HitCounter {
    // Sekunda i broj pogodaka u njoj, najstarija napred.
    seconds: VecDeque<(i32, i32)>,
    // Zbir svih brojeva u redu, i isteklih koji još nisu izašli.
    total: i32,
}

impl HitCounter {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn hit(&mut self, timestamp: i32) {
        self.total += 1;
        match self.seconds.back_mut() {
            // Ista sekunda kao kod prethodnog pogotka: samo brojač.
            Some((second, count)) if *second == timestamp => *count += 1,
            _ => {
                // Red raste i kad niko ne pita. Sa 300 ranijih sekundi
                // bar jedna je sigurno istekla, pa više od 300 nema.
                if self.seconds.len() == 300 {
                    self.forget_old(timestamp);
                }
                self.seconds.push_back((timestamp, 1));
            }
        }
    }

    pub fn get_hits(&mut self, timestamp: i32) -> i32 {
        self.forget_old(timestamp);
        self.total
    }

    fn forget_old(&mut self, now: i32) {
        while let Some(&(second, count)) = self.seconds.front() {
            // Prvi koji još važi zaustavlja čišćenje.
            if now - second < 300 {
                break;
            }
            // Cela sekunda izlazi odjednom, sa svim svojim pogocima.
            self.seconds.pop_front();
            self.total -= count;
        }
    }
}
