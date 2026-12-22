//! Count-Min Sketch: nekoliko redova brojača, a reč u svakom ima po jedan.
//! Dodavanje i pitanje O(dužina reči + broj redova), memorija stalna.

/// Jedan broj od 64 bita iz cele reči (FNV-1a, pa dodatno mešanje).
fn hash(word: &str) -> u64 {
    let mut h = 0xCBF2_9CE4_8422_2325u64;
    for byte in word.bytes() {
        h = (h ^ u64::from(byte)).wrapping_mul(0x0100_0000_01B3);
    }
    h ^ (h >> 32)
}

pub struct Sketch {
    /// Svi redovi jedan za drugim, svaki sa `width` brojača.
    counts: Vec<u64>,
    /// Stepen dvojke, da izbor mesta bude maska umesto deljenja.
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

    /// Višak je najviše `share` svih dodavanja, a veći od toga dobije u
    /// proseku najviše `risk` pitanja: 0.001 i 0.01 su 0,1 % i 1 %.
    pub fn with_error(share: f64, risk: f64) -> Self {
        let width = (std::f64::consts::E / share).ceil();
        let rows = (1.0 / risk).ln().ceil();
        Self::new(width as usize, rows as usize)
    }

    /// Po jedno mesto u svakom redu. Svaki red isti broj meša drugačije,
    /// pa reči koje se sudare u jednom u drugom najčešće nisu zajedno.
    fn places(&self, word: &str) -> impl Iterator<Item = usize> + use<> {
        let (h, width) = (hash(word), self.width);
        (0..self.counts.len() / width).map(move |row| {
            let salt = (row as u64 + 1).wrapping_mul(0x9E37_79B9_7F4A_7C15);
            let mixed = (h ^ salt).wrapping_mul(0xD6E8_FEB8_6659_FD93);
            row * width + ((mixed ^ (mixed >> 32)) as usize & (width - 1))
        })
    }

    pub fn add(&mut self, word: &str) {
        for at in self.places(word) {
            self.counts[at] += 1;
        }
    }

    /// Povlači jedno ranije dodavanje iste reči.
    pub fn remove(&mut self, word: &str) {
        for at in self.places(word) {
            self.counts[at] -= 1;
        }
    }

    /// Nikad manje od pravog broja, a najčešće tačno ili malo više.
    pub fn count(&self, word: &str) -> u64 {
        // Svaki red preteruje za tuđa dodavanja, pa je najmanji najbliži.
        let mine = self.places(word).map(|at| self.counts[at]);
        mine.min().unwrap_or(0)
    }

    /// Dodaje sve što je izbrojao drugi, iste veličine.
    pub fn merge(&mut self, other: &Sketch) {
        assert_eq!(self.width, other.width);
        assert_eq!(self.counts.len(), other.counts.len());
        for (mine, theirs) in self.counts.iter_mut().zip(&other.counts) {
            *mine += theirs;
        }
    }
}
