//! Bitovi u spratovima: dole je po jedan bit za svaki broj, a iznad po
//! jedan bit za svaku grupu od 64 koji kaže ima li u njoj slobodnih.
//! Izdaje uvek najmanji slobodan. O(log n) po pozivu, osnova je 64.

pub struct PhoneDirectory {
    // levels[0] su brojevi, a poslednji sprat je jedna jedina reč.
    levels: Vec<Vec<u64>>,
}

impl PhoneDirectory {
    pub fn new(max_numbers: i32) -> Self {
        let mut levels = Vec::new();
        let mut count = max_numbers as usize;
        loop {
            let mut words = vec![u64::MAX; count.div_ceil(64)];
            // U poslednjoj reči postoje samo bitovi do count.
            let spare = count % 64;
            if spare > 0 {
                words[count / 64] = (1 << spare) - 1;
            }
            // Sledeći sprat ima po jedan bit za svaku reč ovog.
            count = words.len();
            levels.push(words);
            if count == 1 {
                return Self { levels };
            }
        }
    }

    pub fn get(&mut self) -> i32 {
        // Od vrha naniže: najniži bit kaže u koju grupu se silazi.
        let mut at = 0;
        for words in self.levels.iter().rev() {
            let word = words[at];
            if word == 0 {
                return -1;
            }
            at = at * 64 + word.trailing_zeros() as usize;
        }
        // Odozdo naviše: bit se gasi, a iznad samo ako je grupa prazna.
        let mut i = at;
        for words in &mut self.levels {
            words[i / 64] &= !(1 << (i % 64));
            if words[i / 64] != 0 {
                break;
            }
            i /= 64;
        }
        at as i32
    }

    pub fn check(&self, number: i32) -> bool {
        self.levels[0][number as usize / 64] >> (number % 64) & 1 == 1
    }

    pub fn release(&mut self, number: i32) {
        let mut i = number as usize;
        for words in &mut self.levels {
            let before = words[i / 64];
            // Paljenje upaljenog bita ne menja ništa.
            words[i / 64] = before | 1 << (i % 64);
            if before != 0 {
                // Grupa je i pre imala slobodnih, pa vrh to već zna.
                break;
            }
            i /= 64;
        }
    }
}
