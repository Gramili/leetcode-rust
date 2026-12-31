//! Veliki skupovi brojeva i njihov presek, unija i razlika. Roaring bitmap:
//! svaki komad od 65.536 brojeva je ili spisak ili bitovi, šta je manje.

use std::cmp::Ordering;

/// Dotle je spisak od po 2 bajta manji od 8.192 bajta bitova.
const FEW: usize = 4_096;
const WORDS: usize = 1_024;

#[derive(Debug, Clone)]
enum Chunk {
    /// Uređena mesta u komadu.
    List(Vec<u16>),
    /// Bit za svako mesto, i koliko ih je upaljeno.
    Bits(Box<[u64; WORDS]>, usize),
}

/// Skup brojeva `u32`.
#[derive(Debug, Clone, Default)]
pub struct NumberSet {
    /// Gornjih 16 bitova, uređeno. Prazan komad se ne čuva.
    keys: Vec<u16>,
    chunks: Vec<Chunk>,
}

fn split(number: u32) -> (u16, u16) {
    ((number >> 16) as u16, number as u16)
}

impl Chunk {
    fn from_list(places: Vec<u16>) -> Self {
        if places.len() <= FEW {
            return Self::List(places);
        }
        let mut words = Box::new([0; WORDS]);
        for &place in &places {
            words[usize::from(place / 64)] |= 1 << (place % 64);
        }
        Self::Bits(words, places.len())
    }

    fn from_words(words: Box<[u64; WORDS]>) -> Self {
        let count = words.iter().map(|word| word.count_ones() as usize).sum();
        let chunk = Self::Bits(words, count);
        if count > FEW {
            return chunk;
        }
        let mut places = Vec::with_capacity(count);
        chunk.visit(|place| places.push(place));
        Self::List(places)
    }

    fn words(&self) -> Box<[u64; WORDS]> {
        match self {
            Self::Bits(words, _) => words.clone(),
            Self::List(places) => {
                let mut words = Box::new([0; WORDS]);
                for &place in places {
                    words[usize::from(place / 64)] |= 1 << (place % 64);
                }
                words
            }
        }
    }

    fn len(&self) -> usize {
        match self {
            Self::List(places) => places.len(),
            Self::Bits(_, count) => *count,
        }
    }

    fn has(&self, place: u16) -> bool {
        match self {
            Self::List(places) => places.binary_search(&place).is_ok(),
            Self::Bits(words, _) => words[usize::from(place / 64)] >> (place % 64) & 1 == 1,
        }
    }

    fn visit(&self, mut visit: impl FnMut(u16)) {
        match self {
            Self::List(places) => places.iter().for_each(|&place| visit(place)),
            Self::Bits(words, _) => {
                for (at, &word) in words.iter().enumerate() {
                    let mut left = word;
                    while left != 0 {
                        visit((at * 64) as u16 + left.trailing_zeros() as u16);
                        left &= left - 1;
                    }
                }
            }
        }
    }

    fn and(&self, other: &Self) -> Self {
        match (self, other) {
            (Self::List(a), Self::List(b)) => {
                let (mut i, mut j, mut out) = (0, 0, Vec::new());
                while i < a.len() && j < b.len() {
                    let (x, y) = (a[i], b[j]);
                    if x == y {
                        out.push(x);
                    }
                    i += usize::from(x <= y);
                    j += usize::from(y <= x);
                }
                Self::List(out)
            }
            (Self::List(few), rest) | (rest, Self::List(few)) => {
                Self::List(few.iter().copied().filter(|&p| rest.has(p)).collect())
            }
            (Self::Bits(a, _), Self::Bits(b, _)) => {
                let mut words = a.clone();
                words.iter_mut().zip(b.iter()).for_each(|(a, b)| *a &= b);
                Self::from_words(words)
            }
        }
    }

    fn or(&self, other: &Self) -> Self {
        if let (Self::List(a), Self::List(b)) = (self, other) {
            let mut all = [a.as_slice(), b].concat();
            // Dva uređena dela: stabilno uređivanje ih samo spoji.
            all.sort();
            all.dedup();
            return Self::from_list(all);
        }
        let mut words = self.words();
        match other {
            Self::List(places) => {
                for &place in places {
                    words[usize::from(place / 64)] |= 1 << (place % 64);
                }
            }
            Self::Bits(b, _) => words.iter_mut().zip(b.iter()).for_each(|(a, b)| *a |= b),
        }
        Self::from_words(words)
    }

    fn minus(&self, other: &Self) -> Self {
        match (self, other) {
            (Self::List(a), rest) => {
                Self::List(a.iter().copied().filter(|&p| !rest.has(p)).collect())
            }
            (Self::Bits(a, _), rest) => {
                let mut words = a.clone();
                match rest {
                    Self::List(places) => {
                        for &place in places {
                            words[usize::from(place / 64)] &= !(1 << (place % 64));
                        }
                    }
                    Self::Bits(b, _) => {
                        words.iter_mut().zip(b.iter()).for_each(|(a, b)| *a &= !b);
                    }
                }
                Self::from_words(words)
            }
        }
    }
}

impl FromIterator<u32> for NumberSet {
    /// Brojevi smeju da se ponavljaju i da budu bez reda. Uređen ulaz se
    /// slaže komad po komad, bez kopije celog spiska.
    fn from_iter<I: IntoIterator<Item = u32>>(numbers: I) -> Self {
        let (mut set, mut part) = (Self::default(), Vec::<u16>::new());
        let mut numbers = numbers.into_iter();
        let (mut last, mut rest) = (None, Vec::new());
        for number in numbers.by_ref() {
            if last == Some(number) {
                continue;
            }
            if last.is_some_and(|last| number < last) {
                // Red je prekinut: ostatak mora prvo da se uredi.
                rest.push(number);
                break;
            }
            let (key, place) = split(number);
            if set.keys.last() != Some(&key) {
                if last.is_some() {
                    set.chunks.push(Chunk::from_list(std::mem::take(&mut part)));
                }
                set.keys.push(key);
            }
            part.push(place);
            last = Some(number);
        }
        if last.is_some() {
            set.chunks.push(Chunk::from_list(part));
        }
        if rest.is_empty() {
            return set;
        }
        rest.extend(numbers);
        rest.sort_unstable();
        set.or(&rest.into_iter().collect())
    }
}

impl NumberSet {
    pub fn new() -> Self {
        Self::default()
    }

    /// `true` ako je broj nov.
    pub fn insert(&mut self, number: u32) -> bool {
        let (key, place) = split(number);
        let at = match self.keys.binary_search(&key) {
            Ok(at) => at,
            Err(at) => {
                self.keys.insert(at, key);
                self.chunks.insert(at, Chunk::List(Vec::new()));
                at
            }
        };
        let chunk = &mut self.chunks[at];
        match chunk {
            Chunk::Bits(words, count) => {
                let word = &mut words[usize::from(place / 64)];
                let new = *word >> (place % 64) & 1 == 0;
                *word |= 1 << (place % 64);
                *count += usize::from(new);
                new
            }
            Chunk::List(places) => {
                let Err(i) = places.binary_search(&place) else {
                    return false;
                };
                places.insert(i, place);
                if places.len() > FEW {
                    *chunk = Chunk::from_list(std::mem::take(places));
                }
                true
            }
        }
    }

    /// `true` ako je broj bio u skupu.
    pub fn remove(&mut self, number: u32) -> bool {
        let (key, place) = split(number);
        let Ok(at) = self.keys.binary_search(&key) else {
            return false;
        };
        let chunk = &mut self.chunks[at];
        if !chunk.has(place) {
            return false;
        }
        match chunk {
            Chunk::List(places) => places.retain(|&other| other != place),
            Chunk::Bits(words, count) => {
                words[usize::from(place / 64)] &= !(1 << (place % 64));
                *count -= 1;
                // Nazad u spisak tek na pola granice, da jedan broj koji
                // se dodaje i izbacuje ne menja oblik svaki put.
                if *count <= FEW / 2 {
                    *chunk = Chunk::from_words(words.clone());
                }
            }
        }
        if chunk.len() == 0 {
            self.keys.remove(at);
            self.chunks.remove(at);
        }
        true
    }

    pub fn contains(&self, number: u32) -> bool {
        let (key, place) = split(number);
        let found = self.keys.binary_search(&key);
        found.is_ok_and(|at| self.chunks[at].has(place))
    }

    pub fn len(&self) -> usize {
        self.chunks.iter().map(Chunk::len).sum()
    }

    pub fn is_empty(&self) -> bool {
        self.chunks.is_empty()
    }

    /// Brojevi redom, od najmanjeg.
    pub fn for_each(&self, mut visit: impl FnMut(u32)) {
        for (&key, chunk) in self.keys.iter().zip(&self.chunks) {
            chunk.visit(|place| visit(u32::from(key) << 16 | u32::from(place)));
        }
    }

    pub fn to_vec(&self) -> Vec<u32> {
        let mut out = Vec::with_capacity(self.len());
        self.for_each(|number| out.push(number));
        out
    }

    /// U oba skupa.
    pub fn and(&self, other: &Self) -> Self {
        self.join(other, false, false, Chunk::and)
    }

    /// Bar u jednom.
    pub fn or(&self, other: &Self) -> Self {
        self.join(other, true, true, Chunk::or)
    }

    /// U ovom, a ne u drugom.
    pub fn minus(&self, other: &Self) -> Self {
        self.join(other, true, false, Chunk::minus)
    }

    /// Ide kroz komade oba skupa; `mine` i `theirs` kažu da li ostaje
    /// komad koji drugi skup nema.
    fn join(
        &self,
        other: &Self,
        mine: bool,
        theirs: bool,
        both: impl Fn(&Chunk, &Chunk) -> Chunk,
    ) -> Self {
        let (mut i, mut j, mut out) = (0, 0, Self::default());
        let mut push = |key: u16, chunk: Chunk| {
            if chunk.len() > 0 {
                out.keys.push(key);
                out.chunks.push(chunk);
            }
        };
        while i < self.keys.len() || j < other.keys.len() {
            let order = match (self.keys.get(i), other.keys.get(j)) {
                (Some(a), Some(b)) => a.cmp(b),
                (Some(_), None) => Ordering::Less,
                _ => Ordering::Greater,
            };
            match order {
                Ordering::Less if mine => push(self.keys[i], self.chunks[i].clone()),
                Ordering::Greater if theirs => push(other.keys[j], other.chunks[j].clone()),
                Ordering::Equal => push(self.keys[i], both(&self.chunks[i], &other.chunks[j])),
                _ => {}
            }
            i += usize::from(order != Ordering::Greater);
            j += usize::from(order != Ordering::Less);
        }
        out
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::BTreeSet;

    /// Komadi raznih gustina: gust, redak, prazan, i ivica `u32`.
    fn numbers(seed: u64) -> BTreeSet<u32> {
        let mut x = seed.wrapping_mul(0x9E37_79B9_7F4A_7C15) | 1;
        let mut set = BTreeSet::new();
        for chunk in [0u32, 1, 2, 7, 65_535] {
            x ^= x << 13;
            x ^= x >> 7;
            x ^= x << 17;
            let count = [0, 1, 50, 4_096, 4_097, 30_000][(x >> 20) as usize % 6];
            for _ in 0..count {
                x ^= x << 13;
                x ^= x >> 7;
                x ^= x << 17;
                set.insert(chunk << 16 | (x >> 30) as u32 & 0xFFFF);
            }
        }
        set
    }

    fn list(set: impl IntoIterator<Item = u32>) -> Vec<u32> {
        set.into_iter().collect()
    }

    #[test]
    fn operations_agree_with_btree_set() {
        for seed in 1..30 {
            let (a, b) = (numbers(seed), numbers(seed + 1_000));
            let (x, y) = (list(a.clone()), list(b.clone()));
            let x: NumberSet = x.into_iter().rev().collect();
            let y: NumberSet = y.into_iter().collect();
            // Uređen početak, pa ostatak bez reda, uz ponavljanja.
            let (head, tail) = (x.to_vec(), y.to_vec());
            let mixed = head.iter().chain(&tail).chain(&head).copied();
            assert_eq!(mixed.collect::<NumberSet>().to_vec(), x.or(&y).to_vec());
            assert_eq!(x.to_vec(), list(a.clone()));
            for (got, want) in [
                (x.and(&y), list(a.intersection(&b).copied())),
                (x.or(&y), list(a.union(&b).copied())),
                (x.minus(&y), list(a.difference(&b).copied())),
            ] {
                assert_eq!(got.to_vec(), want, "{seed}");
                assert_eq!(got.len(), want.len());
                assert_eq!(got.is_empty(), want.is_empty());
            }
        }
    }

    #[test]
    fn single_changes_cross_both_shapes() {
        let (mut set, mut real, mut x) = (NumberSet::new(), BTreeSet::new(), 3u64);
        // Prvo uglavnom raste preko granice, pa pada ispod nje.
        for step in 0..60_000 {
            x ^= x << 13;
            x ^= x >> 7;
            x ^= x << 17;
            let number = (x % 9_000) as u32 + 60_000;
            let grow = (x >> 40) % 10 < if step < 30_000 { 8 } else { 1 };
            if grow {
                assert_eq!(set.insert(number), real.insert(number));
            } else {
                assert_eq!(set.remove(number), real.remove(&number));
            }
            assert_eq!(set.contains(number), grow);
        }
        assert_eq!(set.to_vec(), list(real.clone()));
        for number in real {
            assert!(set.remove(number));
        }
        assert!(set.is_empty());
    }
}
