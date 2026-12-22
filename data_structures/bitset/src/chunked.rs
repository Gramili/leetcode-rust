//! Zbijeni blokovi, ideja iz Roaring bitmapa: raspon se deli na blokove, a
//! svaki neprazan blok se čuva kao spisak ili kao bitovi, šta je manje.

use std::cmp::Ordering;

enum Block {
    /// Uređena mesta unutar bloka, po dva bajta.
    Few(Vec<u16>),
    /// Po jedan bit za svako mesto u bloku.
    Many(Vec<u64>),
}

pub struct Set {
    /// Blok ima 2^shift brojeva; kod Roaring-a je shift uvek 16.
    shift: u32,
    /// Redni brojevi nepraznih blokova, uređeni, i njihov sadržaj.
    keys: Vec<u32>,
    blocks: Vec<Block>,
}

/// Broj mesta do kog spisak nije veći od bitova: 16 bitova po mestu.
fn limit(shift: u32) -> usize {
    (1 << shift) / 16
}

/// Bitovi za spisak mesta.
fn to_words(places: &[u16], shift: u32) -> Vec<u64> {
    let mut words = vec![0; (1 << shift) / 64];
    for &place in places {
        words[usize::from(place / 64)] |= 1 << (place % 64);
    }
    words
}

/// Mesta svih jedinica, redom.
fn to_places(words: &[u64]) -> Vec<u16> {
    let mut places = Vec::new();
    for (at, &word) in words.iter().enumerate() {
        let mut left = word;
        while left != 0 {
            places.push((at * 64) as u16 + left.trailing_zeros() as u16);
            left &= left - 1;
        }
    }
    places
}

/// Bira manji oblik za bitove; prazan blok se ne čuva.
fn from_words(words: Vec<u64>, shift: u32) -> Option<Block> {
    let count: u32 = words.iter().map(|word| word.count_ones()).sum();
    match count as usize {
        0 => None,
        n if n <= limit(shift) => Some(Block::Few(to_places(&words))),
        _ => Some(Block::Many(words)),
    }
}

impl Block {
    fn has(&self, place: u16) -> bool {
        let (word, bit) = (usize::from(place / 64), place % 64);
        match self {
            Block::Few(places) => places.binary_search(&place).is_ok(),
            Block::Many(words) => words[word] >> bit & 1 == 1,
        }
    }

    fn words(&self, shift: u32) -> Vec<u64> {
        match self {
            Block::Few(places) => to_words(places, shift),
            Block::Many(words) => words.clone(),
        }
    }

    fn intersect(&self, other: &Block, shift: u32) -> Option<Block> {
        match (self, other) {
            // Oba su puna: reč po reč, pa se obliku ponovo bira veličina.
            (Block::Many(a), Block::Many(b)) => {
                let both = a.iter().zip(b).map(|(a, b)| a & b);
                from_words(both.collect(), shift)
            }
            // Bar jedan je kratak: prolazi se kroz njega, a pita drugi.
            (Block::Few(few), rest) | (rest, Block::Few(few)) => {
                let both = few.iter().copied().filter(|&p| rest.has(p));
                let places: Vec<u16> = both.collect();
                (!places.is_empty()).then_some(Block::Few(places))
            }
        }
    }

    fn union(&self, other: &Block, shift: u32) -> Option<Block> {
        let mut words = self.words(shift);
        match other {
            Block::Few(places) => {
                for &place in places {
                    words[usize::from(place / 64)] |= 1 << (place % 64);
                }
            }
            Block::Many(more) => {
                words.iter_mut().zip(more).for_each(|(a, b)| *a |= b);
            }
        }
        from_words(words, shift)
    }
}

impl Set {
    fn empty(shift: u32) -> Self {
        assert!((6..=16).contains(&shift));
        Self {
            shift,
            keys: Vec::new(),
            blocks: Vec::new(),
        }
    }

    fn push(&mut self, key: u32, block: Option<Block>) {
        if let Some(block) = block {
            self.keys.push(key);
            self.blocks.push(block);
        }
    }

    pub fn from_values(values: &[u32], shift: u32) -> Self {
        let mut sorted = values.to_vec();
        sorted.sort_unstable();
        sorted.dedup();
        let mut set = Self::empty(shift);
        // Uzastopni brojevi sa istim gornjim bitovima su jedan blok.
        for run in sorted.chunk_by(|a, b| a >> shift == b >> shift) {
            let low = |value: &u32| (value & ((1 << shift) - 1)) as u16;
            let places: Vec<u16> = run.iter().map(low).collect();
            let block = if places.len() <= limit(shift) {
                Block::Few(places)
            } else {
                Block::Many(to_words(&places, shift))
            };
            set.push(run[0] >> shift, Some(block));
        }
        set
    }

    pub fn contains(&self, value: u32) -> bool {
        let place = (value & ((1 << self.shift) - 1)) as u16;
        let found = self.keys.binary_search(&(value >> self.shift));
        found.is_ok_and(|at| self.blocks[at].has(place))
    }

    pub fn intersect(&self, other: &Set) -> Set {
        assert_eq!(self.shift, other.shift);
        let (mut i, mut j) = (0, 0);
        let mut out = Self::empty(self.shift);
        while i < self.keys.len() && j < other.keys.len() {
            match self.keys[i].cmp(&other.keys[j]) {
                // Blok koji drugi nema preskače se ceo, bez čitanja.
                Ordering::Less => i += 1,
                Ordering::Greater => j += 1,
                Ordering::Equal => {
                    let (a, b) = (&self.blocks[i], &other.blocks[j]);
                    out.push(self.keys[i], a.intersect(b, self.shift));
                    i += 1;
                    j += 1;
                }
            }
        }
        out
    }

    pub fn union(&self, other: &Set) -> Set {
        assert_eq!(self.shift, other.shift);
        let (mut i, mut j) = (0, 0);
        let mut out = Self::empty(self.shift);
        while i < self.keys.len() || j < other.keys.len() {
            // Kad je jedan skup potrošen, njegov ključ je veći od svih.
            let a = self.keys.get(i).copied().unwrap_or(u32::MAX);
            let b = other.keys.get(j).copied().unwrap_or(u32::MAX);
            let nothing = Block::Few(Vec::new());
            let left = if a <= b { &self.blocks[i] } else { &nothing };
            let right = if b <= a { &other.blocks[j] } else { &nothing };
            out.push(a.min(b), left.union(right, self.shift));
            i += usize::from(a <= b);
            j += usize::from(b <= a);
        }
        out
    }

    pub fn values(&self) -> Vec<u32> {
        let mut out = Vec::new();
        for (key, block) in self.keys.iter().zip(&self.blocks) {
            let full = |place: u16| key << self.shift | u32::from(place);
            match block {
                Block::Few(places) => {
                    out.extend(places.iter().map(|&place| full(place)));
                }
                Block::Many(words) => {
                    out.extend(to_places(words).into_iter().map(full));
                }
            }
        }
        out
    }

    /// Koliko blokova je spisak, a koliko bitovi.
    pub fn shapes(&self) -> (usize, usize) {
        let few = |block: &&Block| matches!(block, Block::Few(_));
        let few = self.blocks.iter().filter(few).count();
        (few, self.blocks.len() - few)
    }
}
