//! Kružni bafer od 300 mesta, po jedno za svaku sekundu prozora. Upis je
//! uvek O(1), čitanje O(w), jer sabira svih w = 300 mesta. Memorija O(w).

pub struct HitCounter {
    // Na mestu t % 300: poslednja sekunda koja je tu pisala, i njen broj.
    slots: Vec<(i32, i32)>,
}

impl HitCounter {
    pub fn new() -> Self {
        // Broj 0 znači prazno mesto, pa sekunda uz njega nije važna.
        Self {
            slots: vec![(0, 0); 300],
        }
    }

    pub fn hit(&mut self, timestamp: i32) {
        let slot = &mut self.slots[timestamp as usize % 300];
        if slot.0 == timestamp {
            slot.1 += 1;
        } else {
            // Tu je sekunda od pre 300, 600 ili više: ide preko nje.
            *slot = (timestamp, 1);
        }
    }

    pub fn get_hits(&self, timestamp: i32) -> i32 {
        // Na mestu možda stoji stara sekunda, pa se svaka proverava.
        self.slots
            .iter()
            .filter(|(second, _)| timestamp - second < 300)
            .map(|(_, count)| count)
            .sum()
    }
}

impl Default for HitCounter {
    fn default() -> Self {
        Self::new()
    }
}
