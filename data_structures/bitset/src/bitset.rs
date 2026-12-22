//! Bitset: broj v je bit v % 64 u reči v / 64. Presek i unija rade po 64
//! broja odjednom, O(raspon / 64). Memorija raspon / 8 bajtova.

#[derive(Default)]
pub struct Set {
    words: Vec<u64>,
}

impl Set {
    pub fn from_values(values: &[u32]) -> Self {
        let mut set = Self::default();
        // Od najvećeg broja, da se niz reči zauzme samo jednom.
        if let Some(&top) = values.iter().max() {
            set.words = vec![0; top as usize / 64 + 1];
        }
        for &value in values {
            set.insert(value);
        }
        set
    }

    /// Vraća da li je broj bio nov, kao i `HashSet::insert`.
    pub fn insert(&mut self, value: u32) -> bool {
        let (word, bit) = (value as usize / 64, 1u64 << (value % 64));
        if word >= self.words.len() {
            self.words.resize(word + 1, 0);
        }
        let new = self.words[word] & bit == 0;
        self.words[word] |= bit;
        new
    }

    pub fn remove(&mut self, value: u32) {
        if let Some(word) = self.words.get_mut(value as usize / 64) {
            *word &= !(1u64 << (value % 64));
        }
    }

    pub fn contains(&self, value: u32) -> bool {
        // Reč van niza je isto što i reč puna nula.
        let word = self.words.get(value as usize / 64);
        word.is_some_and(|word| word >> (value % 64) & 1 == 1)
    }

    pub fn intersect(&self, other: &Set) -> Set {
        // `zip` staje kod kraćeg niza, i to je ovde tačno: dalje je
        // jedan od skupova prazan.
        let pairs = self.words.iter().zip(&other.words);
        Set {
            words: pairs.map(|(a, b)| a & b).collect(),
        }
    }

    pub fn union(&self, other: &Set) -> Set {
        // Polazi se od dužeg, jer rep dužeg mora da ostane u uniji.
        let (long, short) = if self.words.len() >= other.words.len() {
            (self, other)
        } else {
            (other, self)
        };
        let mut words = long.words.clone();
        for (word, more) in words.iter_mut().zip(&short.words) {
            *word |= more;
        }
        Set { words }
    }

    pub fn len(&self) -> usize {
        let ones = self.words.iter().map(|word| word.count_ones());
        ones.sum::<u32>() as usize
    }

    pub fn is_empty(&self) -> bool {
        self.words.iter().all(|&word| word == 0)
    }

    /// Brojevi redom, od najmanjeg.
    pub fn values(&self) -> Vec<u32> {
        let mut out = Vec::with_capacity(self.len());
        for (at, &word) in self.words.iter().enumerate() {
            let mut left = word;
            while left != 0 {
                // Broj nula na desnom kraju je mesto najniže jedinice.
                out.push(at as u32 * 64 + left.trailing_zeros());
                // Ta jedinica se gasi, pa je sledeća na redu.
                left &= left - 1;
            }
        }
        out
    }
}
