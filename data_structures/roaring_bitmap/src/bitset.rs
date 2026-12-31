//! Bitset: po jedan bit za svaki broj od nule do najvećeg člana.
//! Presek O(raspon / 64), pitanje O(1), memorija raspon / 8 bajtova.

pub struct Set {
    words: Vec<u64>,
}

impl Set {
    /// Brojevi moraju da budu uređeni, bez ponavljanja.
    pub fn from_sorted(values: &[u32]) -> Self {
        // Dužinu određuje najveći broj, a ne koliko ih ima.
        let len = values.last().map_or(0, |&top| top as usize / 64 + 1);
        let mut words = vec![0; len];
        for &value in values {
            words[value as usize / 64] |= 1 << (value % 64);
        }
        Self { words }
    }

    /// `true` ako je broj nov.
    pub fn insert(&mut self, value: u32) -> bool {
        let at = value as usize / 64;
        if at >= self.words.len() {
            // Jedan velik broj zauzme mesto za sve manje od sebe.
            self.words.resize(at + 1, 0);
        }
        let new = !self.contains(value);
        self.words[at] |= 1 << (value % 64);
        new
    }

    pub fn contains(&self, value: u32) -> bool {
        let word = self.words.get(value as usize / 64);
        word.is_some_and(|word| word >> (value % 64) & 1 == 1)
    }

    pub fn intersect(&self, other: &Set) -> Set {
        // Čita se svaka reč, i kad u njoj nema nijednog člana.
        let pairs = self.words.iter().zip(&other.words);
        Set {
            words: pairs.map(|(a, b)| a & b).collect(),
        }
    }

    pub fn values(&self) -> Vec<u32> {
        let mut out = Vec::new();
        for (at, &word) in self.words.iter().enumerate() {
            let mut left = word;
            while left != 0 {
                out.push(at as u32 * 64 + left.trailing_zeros());
                left &= left - 1;
            }
        }
        out
    }

    /// Bajtova za same podatke.
    pub fn bytes(&self) -> usize {
        self.words.len() * 8
    }
}
