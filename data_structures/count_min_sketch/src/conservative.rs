//! Oprezno dodavanje: podiže se samo onaj brojač koji bi inače bio premali.
//! Isto vreme i memorija, manji višak, ali dodavanje više ne može da se
//! povuče.

/// Jedan broj od 64 bita iz cele reči (FNV-1a, pa dodatno mešanje).
fn hash(word: &str) -> u64 {
    let mut h = 0xCBF2_9CE4_8422_2325u64;
    for byte in word.bytes() {
        h = (h ^ u64::from(byte)).wrapping_mul(0x0100_0000_01B3);
    }
    h ^ (h >> 32)
}

pub struct Sketch {
    counts: Vec<u64>,
    width: usize,
}

impl Sketch {
    pub fn new(width: usize, rows: usize) -> Self {
        let width = width.next_power_of_two();
        Self {
            counts: vec![0; width * rows],
            width,
        }
    }

    /// Po jedno mesto u svakom redu, isto kao u običnom.
    fn places(&self, word: &str) -> impl Iterator<Item = usize> + use<> {
        let (h, width) = (hash(word), self.width);
        (0..self.counts.len() / width).map(move |row| {
            let salt = (row as u64 + 1).wrapping_mul(0x9E37_79B9_7F4A_7C15);
            let mixed = (h ^ salt).wrapping_mul(0xD6E8_FEB8_6659_FD93);
            row * width + ((mixed ^ (mixed >> 32)) as usize & (width - 1))
        })
    }

    pub fn add(&mut self, word: &str) {
        // Pre ovog dodavanja reč je viđena najviše ovoliko puta.
        let new = self.count(word) + 1;
        for at in self.places(word) {
            // Brojač koji je već viši podigle su druge reči.
            self.counts[at] = self.counts[at].max(new);
        }
    }

    /// Nije ispravno: brojač možda nikad nije ni bio podignut za ovu reč.
    pub fn remove(&mut self, word: &str) {
        for at in self.places(word) {
            self.counts[at] = self.counts[at].saturating_sub(1);
        }
    }

    pub fn count(&self, word: &str) -> u64 {
        let mine = self.places(word).map(|at| self.counts[at]);
        mine.min().unwrap_or(0)
    }
}
