//! Bitovi u nivoima: jedan bit po broju, a iznad toga po jedan bit za svaku
//! reč koja nije prazna.

/// U jednoj reči je `2^SHIFT` bitova, a `SHIFT` je najviše 6.
pub struct Levels<const SHIFT: u32> {
    /// Nivo 0 su sami brojevi. Bit `i` u nivou iznad kaže da reč `i` ispod
    /// nije nula. Poslednji nivo je jedna reč.
    levels: Vec<Vec<u64>>,
}

impl<const SHIFT: u32> Levels<SHIFT> {
    /// Skup za brojeve od 0 do ispod `2^bits`.
    pub fn new(bits: u32) -> Self {
        const { assert!(SHIFT >= 1 && SHIFT <= 6) };
        let (mut levels, mut left) = (Vec::new(), bits);
        while left > SHIFT {
            left -= SHIFT;
            levels.push(vec![0; 1 << left]);
        }
        levels.push(vec![0]);
        Levels { levels }
    }

    /// Reč u kojoj je mesto, i bit u njoj.
    fn split(at: usize) -> (usize, usize) {
        (at >> SHIFT, at & ((1 << SHIFT) - 1))
    }

    /// Najmanji član koji nije manji od `from`.
    pub fn next(&self, from: u32) -> Option<u32> {
        let mut at = from as usize;
        for (height, level) in self.levels.iter().enumerate() {
            let (word, bit) = Self::split(at);
            // Bitovi ispod traženog mesta otpadaju pomeranjem.
            let rest = level.get(word)? >> bit;
            if rest != 0 {
                at += rest.trailing_zeros() as usize;
                // Naniže se u svakoj reči uzima najniži bit.
                for lower in self.levels[..height].iter().rev() {
                    let first = lower[at].trailing_zeros() as usize;
                    at = at << SHIFT | first;
                }
                return Some(at as u32);
            }
            // U ovoj reči nema više ničega: koja je sledeća neprazna?
            at = word + 1;
        }
        None
    }

    /// Vraća `false` ako je broj već u skupu.
    pub fn insert(&mut self, value: u32) -> bool {
        let mut at = value as usize;
        for level in &mut self.levels {
            let (word, bit) = Self::split(at);
            let before = level[word];
            level[word] |= 1 << bit;
            if before != 0 {
                // Reč ni pre nije bila prazna, pa se iznad sve već zna. Bit
                // može da postoji samo u prvom nivou.
                return before >> bit & 1 == 0;
            }
            at = word;
        }
        true
    }

    /// Vraća `false` ako broja nije ni bilo.
    pub fn remove(&mut self, value: u32) -> bool {
        let mut at = value as usize;
        for level in &mut self.levels {
            let (word, bit) = Self::split(at);
            if level[word] >> bit & 1 == 0 {
                // Samo u prvom nivou: iznad je bit neprazne reči upaljen.
                return false;
            }
            level[word] &= !(1 << bit);
            if level[word] != 0 {
                // Reč nije ostala prazna, pa se iznad ništa ne menja.
                return true;
            }
            at = word;
        }
        true
    }
}
