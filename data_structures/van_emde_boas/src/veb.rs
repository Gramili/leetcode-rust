//! Van Emde Boas stablo: broj od `b` bitova je redni broj kante (gornja
//! polovina bitova) i mesto u njoj (donja), a kanta je ista struktura.

/// Skup brojeva ispod `2^bits`. Raspon do `BASE` bitova je jedna reč.
pub struct VanEmdeBoas<const BASE: u32> {
    bits: u32,
    root: Part<BASE>,
}

struct Part<const BASE: u32> {
    /// Mali raspon: jedan bit po broju. U velikom se ne koristi.
    word: u64,
    /// Veliki raspon; pravi se tek kad u njega nešto stigne.
    big: Option<Box<Big<BASE>>>,
}

struct Big<const BASE: u32> {
    /// Najmanji član stoji samo ovde, i nije ni u jednoj kanti. Kad je
    /// `min > max`, skup je prazan.
    min: u32,
    /// Najveći je i ovde i u svojoj kanti.
    max: u32,
    /// Redni brojevi kanti koje nisu prazne.
    summary: Part<BASE>,
    clusters: Vec<Part<BASE>>,
}

/// Kanta i mesto u njoj, kad mesto ima `low` bitova.
fn split(value: u32, low: u32) -> (usize, u32) {
    ((value >> low) as usize, value & ((1 << low) - 1))
}

impl<const BASE: u32> Part<BASE> {
    const EMPTY: Self = Part { word: 0, big: None };

    /// Najmanji i najveći, bez ulaska u kante.
    fn ends(&self, bits: u32) -> Option<(u32, u32)> {
        if bits <= BASE {
            let word = self.word;
            let last = || 63 - word.leading_zeros();
            return (word != 0).then(|| (word.trailing_zeros(), last()));
        }
        let big = self.big.as_ref()?;
        (big.min <= big.max).then_some((big.min, big.max))
    }

    fn next(&self, from: u32, bits: u32) -> Option<u32> {
        if bits <= BASE {
            let rest = self.word >> from;
            return (rest != 0).then(|| from + rest.trailing_zeros());
        }
        let (min, max) = self.ends(bits)?;
        if from <= min {
            return Some(min);
        }
        if from > max {
            return None;
        }
        // Odgovor sigurno postoji, i u nekoj je kanti.
        let (big, low) = (self.big.as_ref()?, bits / 2);
        let (high, rest) = split(from, low);
        let own = &big.clusters[high];
        if own.ends(low).is_some_and(|(_, last)| rest <= last) {
            // Sledeći je u istoj kanti: jedini dalji korak.
            return Some((high as u32) << low | own.next(rest, low)?);
        }
        // Inače je prvi u sledećoj nepraznoj, a prvi se zna bez ulaska.
        let high = big.summary.next(high as u32 + 1, bits - low)?;
        let (first, _) = big.clusters[high as usize].ends(low)?;
        Some(high << low | first)
    }

    fn insert(&mut self, mut value: u32, bits: u32) -> bool {
        if bits <= BASE {
            let before = self.word;
            self.word |= 1 << value;
            return before != self.word;
        }
        let ends = self.ends(bits);
        let big = self.big.get_or_insert_with(|| {
            Box::new(Big {
                min: 0,
                max: 0,
                summary: Self::EMPTY,
                clusters: Vec::new(),
            })
        });
        if ends.is_none() {
            // Prvi član: dva upisa, i nijedna kanta se ne dira.
            (big.min, big.max) = (value, value);
            return true;
        }
        if value == big.min {
            return false;
        }
        if value < big.min {
            // Nov najmanji ostaje ovde, a stari ide u svoju kantu.
            std::mem::swap(&mut value, &mut big.min);
        }
        big.max = big.max.max(value);
        let low = bits / 2;
        if big.clusters.is_empty() {
            let kinds = 1 << (bits - low);
            big.clusters.resize_with(kinds, || Self::EMPTY);
        }
        let (high, rest) = split(value, low);
        let own = &mut big.clusters[high];
        if own.ends(low).is_none() {
            // Kanta je bila prazna, pa je upis u nju gotov u jednom koraku.
            big.summary.insert(high as u32, bits - low);
        }
        own.insert(rest, low)
    }

    fn remove(&mut self, mut value: u32, bits: u32) -> bool {
        if bits <= BASE {
            let before = self.word;
            self.word &= !(1 << value);
            return before != self.word;
        }
        let Some((min, max)) = self.ends(bits) else {
            return false;
        };
        let Some(big) = &mut self.big else {
            return false;
        };
        if value < min || value > max {
            return false;
        }
        if min == max {
            // Bio je jedini: skup je prazan, a kante ostaju za sledeći put.
            (big.min, big.max) = (1, 0);
            return true;
        }
        let low = bits / 2;
        if value == min {
            // Nov najmanji izlazi iz svoje kante i dolazi ovde.
            let first = |part: &Self, bits| part.ends(bits).map(|e| e.0);
            let high = first(&big.summary, bits - low).unwrap_or(0);
            let rest = first(&big.clusters[high as usize], low);
            value = high << low | rest.unwrap_or(0);
            big.min = value;
        }
        let (high, rest) = split(value, low);
        let own = &mut big.clusters[high];
        if !own.remove(rest, low) {
            return false;
        }
        if own.ends(low).is_none() {
            big.summary.remove(high as u32, bits - low);
        }
        if value == max {
            // Najveći je sada u poslednjoj nepraznoj kanti, ako takve ima.
            let last = big.summary.ends(bits - low).and_then(|(_, high)| {
                let (_, last) = big.clusters[high as usize].ends(low)?;
                Some(high << low | last)
            });
            big.max = last.unwrap_or(big.min);
        }
        true
    }
}

impl<const BASE: u32> VanEmdeBoas<BASE> {
    pub fn new(bits: u32) -> Self {
        const { assert!(BASE >= 1 && BASE <= 6) };
        assert!(bits <= 32);
        let root = Part::EMPTY;
        VanEmdeBoas { bits, root }
    }

    /// Najmanji član koji nije manji od `from`.
    pub fn next(&self, from: u32) -> Option<u32> {
        self.root.next(from, self.bits)
    }

    /// Vraća `false` ako je broj već u skupu.
    pub fn insert(&mut self, value: u32) -> bool {
        self.root.insert(value, self.bits)
    }

    /// Vraća `false` ako broja nije ni bilo.
    pub fn remove(&mut self, value: u32) -> bool {
        self.root.remove(value, self.bits)
    }
}
