//! Kružni bafer: k mesta, a nov broj se upisuje preko najstarijeg.
//! Jedan poziv je O(1), a memorija O(k), zauzeta jednom.

pub struct MovingAverage {
    // Tačno k mesta. Nule su na mestima na koja još ništa nije stiglo.
    slots: Vec<i32>,
    // Gde ide sledeći broj. U punom prozoru tu stoji najstariji.
    at: usize,
    // Koliko je brojeva u prozoru; raste do k, pa tu ostaje.
    count: usize,
    // Zbir svih mesta. Ceo broj, pa se ništa ne zaokružuje.
    sum: i64,
}

impl MovingAverage {
    pub fn new(size: i32) -> Self {
        MovingAverage {
            slots: vec![0; size as usize],
            at: 0,
            count: 0,
            sum: 0,
        }
    }

    pub fn next(&mut self, val: i32) -> f64 {
        // Upiši nov broj i uzmi ono što je tu stajalo. Dok prozor nije
        // pun, to je nula, pa oduzimanje ništa ne menja.
        let old = std::mem::replace(&mut self.slots[self.at], val);
        self.sum += i64::from(val) - i64::from(old);
        // Posle poslednjeg mesta dolazi nulto.
        self.at += 1;
        if self.at == self.slots.len() {
            self.at = 0;
        }
        // Dok prozor nije pun, deli se onim koliko brojeva ima.
        self.count = (self.count + 1).min(self.slots.len());
        self.sum as f64 / self.count as f64
    }
}
