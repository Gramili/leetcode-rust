//! Roaring bitmap: raspon je isečen na komade od 65.536 brojeva, a svaki
//! komad uzima najmanji od tri oblika: spisak, bitovi ili opsezi.

use std::cmp::Ordering;

enum Chunk {
    /// Uređena mesta u komadu, 2 bajta po članu.
    List(Vec<u16>),
    /// Bit za svako mesto: 8.192 bajta, ma koliko članova bilo.
    Bits(Vec<u64>),
    /// Prvo i poslednje mesto uzastopnih, 4 bajta po opsegu.
    Runs(Vec<(u16, u16)>),
}

/// Komad ima 2^SHIFT brojeva.
pub struct Set<const SHIFT: u32 = 16> {
    /// Gornji bitovi, uređeni. Komad bez članova se ne čuva.
    keys: Vec<u32>,
    chunks: Vec<Chunk>,
}

impl Chunk {
    /// Najmanji oblik za uređena mesta; `room` su bajtovi za bitove.
    fn pack(places: Vec<u16>, room: usize) -> Chunk {
        let runs = places.chunk_by(|a, b| a + 1 == *b).count();
        if 4 * runs < room.min(2 * places.len()) {
            let runs = places.chunk_by(|a, b| a + 1 == *b);
            let ends = runs.map(|run| (run[0], run[run.len() - 1]));
            Chunk::Runs(ends.collect())
        } else if 2 * places.len() <= room {
            Chunk::List(places)
        } else {
            Chunk::Bits(to_words(&places, room))
        }
    }

    fn places(&self) -> Vec<u16> {
        match self {
            Chunk::List(places) => places.clone(),
            Chunk::Bits(words) => to_places(words),
            Chunk::Runs(runs) => {
                let each = runs.iter().flat_map(|&(a, b)| a..=b);
                each.collect()
            }
        }
    }

    fn has(&self, place: u16) -> bool {
        match self {
            Chunk::List(places) => places.binary_search(&place).is_ok(),
            Chunk::Bits(words) => {
                let word = words[usize::from(place / 64)];
                word >> (place % 64) & 1 == 1
            }
            Chunk::Runs(runs) => {
                let at = runs.partition_point(|run| run.1 < place);
                runs.get(at).is_some_and(|run| run.0 <= place)
            }
        }
    }

    /// Dodaje mesto koga nema, i menja oblik ako je postao prevelik.
    fn add(&mut self, place: u16, room: usize) {
        match self {
            Chunk::Bits(words) => {
                words[usize::from(place / 64)] |= 1 << (place % 64);
            }
            Chunk::List(places) => {
                let at = places.partition_point(|&other| other < place);
                places.insert(at, place);
                // Od ovog člana su bitovi manji od spiska.
                if 2 * places.len() > room {
                    *self = Chunk::Bits(to_words(places, room));
                }
            }
            Chunk::Runs(runs) => {
                join(runs, place);
                // Nov opseg može da znači da je drugi oblik manji.
                *self = shrink(std::mem::take(runs), room);
            }
        }
    }

    fn intersect(&self, other: &Chunk, room: usize) -> Chunk {
        match (self, other) {
            // Dva spiska: dva prsta, dalje ide manji.
            (Chunk::List(a), Chunk::List(b)) => Chunk::List(common(a, b)),
            // Spisak i bilo šta: pita se za svakog člana spiska.
            (Chunk::List(few), rest) | (rest, Chunk::List(few)) => {
                let both = few.iter().copied().filter(|&p| rest.has(p));
                Chunk::List(both.collect())
            }
            (Chunk::Bits(a), Chunk::Bits(b)) => {
                let both = a.iter().zip(b).map(|(a, b)| a & b);
                from_words(both.collect(), room)
            }
            // Opsezi su maska: bitovi van njih se ugase.
            (Chunk::Runs(runs), Chunk::Bits(words)) => {
                let both = clip(words, runs);
                from_words(both, room)
            }
            (Chunk::Bits(_), Chunk::Runs(_)) => other.intersect(self, room),
            (Chunk::Runs(a), Chunk::Runs(b)) => shrink(overlap(a, b), room),
        }
    }
}

fn to_words(places: &[u16], room: usize) -> Vec<u64> {
    let mut words = vec![0; room / 8];
    for &place in places {
        words[usize::from(place / 64)] |= 1 << (place % 64);
    }
    words
}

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

/// Bitovi ostaju bitovi, osim kad je spisak članova manji.
fn from_words(words: Vec<u64>, room: usize) -> Chunk {
    let count: u32 = words.iter().map(|word| word.count_ones()).sum();
    if 2 * count as usize <= room {
        Chunk::List(to_places(&words))
    } else {
        Chunk::Bits(words)
    }
}

/// Dodaje mesto opsezima: samo, ili spojeno sa susedima.
fn join(runs: &mut Vec<(u16, u16)>, place: u16) {
    let at = runs.partition_point(|run| run.1 < place);
    let (mut from, mut to, mut whole) = (at, at, (place, place));
    if at > 0 && runs[at - 1].1 + 1 == place {
        from -= 1;
        whole.0 = runs[from].0;
    }
    if let Some(next) = runs.get(at).filter(|run| run.0 - 1 == place) {
        to += 1;
        whole.1 = next.1;
    }
    runs.splice(from..to, [whole]);
}

fn common(a: &[u16], b: &[u16]) -> Vec<u16> {
    let (mut i, mut j, mut out) = (0, 0, Vec::new());
    while i < a.len() && j < b.len() {
        if a[i] == b[j] {
            out.push(a[i]);
        }
        let (x, y) = (a[i], b[j]);
        i += usize::from(x <= y);
        j += usize::from(y <= x);
    }
    out
}

/// Samo oni bitovi koje pokriva neki opseg.
fn clip(words: &[u64], runs: &[(u16, u16)]) -> Vec<u64> {
    let mut out = vec![0; words.len()];
    for &(first, last) in runs {
        let (from, to) = (usize::from(first / 64), usize::from(last / 64));
        for at in from..=to {
            // Prva i poslednja reč opsega se uzimaju samo delom.
            let low = if at == from { first % 64 } else { 0 };
            let high = if at == to { last % 64 } else { 63 };
            out[at] |= words[at] & (!0 << low) & (!0 >> (63 - high));
        }
    }
    out
}

/// Preklopljeni delovi opsega; dalje ide onaj koji se ranije završava.
fn overlap(a: &[(u16, u16)], b: &[(u16, u16)]) -> Vec<(u16, u16)> {
    let (mut i, mut j, mut out) = (0, 0, Vec::new());
    while i < a.len() && j < b.len() {
        let (first, last) = (a[i].0.max(b[j].0), a[i].1.min(b[j].1));
        if first <= last {
            out.push((first, last));
        }
        if a[i].1 < b[j].1 {
            i += 1;
        } else {
            j += 1;
        }
    }
    out
}

/// Opsezi ostaju opsezi samo dok su najmanji oblik.
fn shrink(runs: Vec<(u16, u16)>, room: usize) -> Chunk {
    let sizes = runs.iter().map(|&(a, b)| usize::from(b - a) + 1);
    let count: usize = sizes.sum();
    let small = 4 * runs.len() < room.min(2 * count);
    let chunk = Chunk::Runs(runs);
    if small {
        chunk
    } else {
        Chunk::pack(chunk.places(), room)
    }
}

impl<const SHIFT: u32> Set<SHIFT> {
    /// Bajtova za bitove jednog komada.
    const ROOM: usize = {
        assert!(SHIFT >= 6 && SHIFT <= 16);
        (1 << SHIFT) / 8
    };

    /// Broj komada, i mesto u njemu.
    fn split(value: u32) -> (u32, u16) {
        (value >> SHIFT, (value & ((1 << SHIFT) - 1)) as u16)
    }

    /// Brojevi moraju da budu uređeni, bez ponavljanja.
    pub fn from_sorted(values: &[u32]) -> Self {
        let (mut keys, mut chunks) = (Vec::new(), Vec::new());
        for part in values.chunk_by(|a, b| a >> SHIFT == b >> SHIFT) {
            let places = part.iter().map(|&value| Self::split(value).1);
            keys.push(part[0] >> SHIFT);
            // Svaki komad bira oblik za sebe, ne gledajući ostale.
            chunks.push(Chunk::pack(places.collect(), Self::ROOM));
        }
        Self { keys, chunks }
    }

    /// `true` ako je broj nov.
    pub fn insert(&mut self, value: u32) -> bool {
        let (key, place) = Self::split(value);
        match self.keys.binary_search(&key) {
            Ok(at) if self.chunks[at].has(place) => return false,
            Ok(at) => self.chunks[at].add(place, Self::ROOM),
            Err(at) => {
                self.keys.insert(at, key);
                self.chunks.insert(at, Chunk::List(vec![place]));
            }
        }
        true
    }

    pub fn contains(&self, value: u32) -> bool {
        let (key, place) = Self::split(value);
        let found = self.keys.binary_search(&key);
        found.is_ok_and(|at| self.chunks[at].has(place))
    }

    pub fn intersect(&self, other: &Self) -> Self {
        let (mut i, mut j) = (0, 0);
        let (mut keys, mut chunks) = (Vec::new(), Vec::new());
        while i < self.keys.len() && j < other.keys.len() {
            match self.keys[i].cmp(&other.keys[j]) {
                // Komad koga drugi nema preskače se ceo.
                Ordering::Less => i += 1,
                Ordering::Greater => j += 1,
                Ordering::Equal => {
                    let (a, b) = (&self.chunks[i], &other.chunks[j]);
                    let both = a.intersect(b, Self::ROOM);
                    if both.bytes() > 0 {
                        keys.push(self.keys[i]);
                        chunks.push(both);
                    }
                    i += 1;
                    j += 1;
                }
            }
        }
        Self { keys, chunks }
    }

    pub fn values(&self) -> Vec<u32> {
        let mut out = Vec::new();
        for (key, chunk) in self.keys.iter().zip(&self.chunks) {
            let whole = |place| key << SHIFT | u32::from(place);
            out.extend(chunk.places().into_iter().map(whole));
        }
        out
    }

    /// Bajtova za same podatke, bez brojeva komada.
    pub fn bytes(&self) -> usize {
        self.chunks.iter().map(Chunk::bytes).sum()
    }

    /// Koliko komada je spisak, bitovi, opsezi.
    pub fn shapes(&self) -> [usize; 3] {
        let mut count = [0; 3];
        for chunk in &self.chunks {
            count[match chunk {
                Chunk::List(_) => 0,
                Chunk::Bits(_) => 1,
                Chunk::Runs(_) => 2,
            }] += 1;
        }
        count
    }
}

impl Chunk {
    fn bytes(&self) -> usize {
        match self {
            Chunk::List(places) => 2 * places.len(),
            Chunk::Bits(words) => 8 * words.len(),
            Chunk::Runs(runs) => 4 * runs.len(),
        }
    }
}
