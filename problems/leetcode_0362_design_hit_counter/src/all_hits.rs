//! Red sa sekundom svakog pogotka. Jedan poziv je O(1) u proseku, a
//! memorija O(n): koliko pogodaka u prozoru, toliko zapisa.

use std::collections::VecDeque;

#[derive(Default)]
pub struct HitCounter {
    // Sekunda svakog pogotka, najstariji napred. Vremena ne opadaju.
    hits: VecDeque<i32>,
}

impl HitCounter {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn hit(&mut self, timestamp: i32) {
        self.hits.push_back(timestamp);
    }

    pub fn get_hits(&mut self, timestamp: i32) -> i32 {
        // Ko je star tačno 300 sekundi, više se ne broji.
        while self.hits.front().is_some_and(|t| timestamp - t >= 300) {
            self.hits.pop_front();
        }
        // Sve što je ostalo je u prozoru, pa je odgovor dužina reda.
        self.hits.len() as i32
    }
}
