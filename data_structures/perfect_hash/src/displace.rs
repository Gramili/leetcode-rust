//! Pomeraji po kantama: tabela ima tačno n mesta, a svaka mala kanta reči
//! dobije seme sa kojim sve njene reči padnu na još slobodna mesta.

use std::cmp::Reverse;

/// FNV-1a, pa mešanje, da i donji bitovi zavise od svih slova.
fn hash(word: &str) -> u64 {
    let start = 0xCBF2_9CE4_8422_2325;
    let mut h: u64 = word.bytes().fold(start, |h, byte| {
        (h ^ u64::from(byte)).wrapping_mul(0x0100_0000_01B3)
    });
    h = (h ^ (h >> 32)).wrapping_mul(0xD6E8_FEB8_6659_FD93);
    h ^ (h >> 32)
}

/// Gornja 32 bita su razlomak od 0 do 1, a množe se veličinom.
fn scale(x: u64, size: usize) -> usize {
    (((x >> 32) * size as u64) >> 32) as usize
}

/// Mesto od 0 do `size`. Drugo seme daje sasvim drugačiji raspored.
fn spot(hash: u64, seed: u32, size: usize) -> usize {
    let x = (hash ^ u64::from(seed)).wrapping_mul(0x9E37_79B9_7F4A_7C15);
    scale((x ^ (x >> 32)).wrapping_mul(0xD6E8_FEB8_6659_FD93), size)
}

/// Za svako mesto redni broj reči koja ga je uzela.
type Taken = [Option<usize>];

/// Toliko reči je u proseku u jednoj kanti.
const PER_BUCKET: usize = 3;
/// Najviši bit: ostatak nije seme, nego gotovo mesto.
const DIRECT: u32 = 1 << 31;

pub struct Map<'a> {
    seeds: Vec<u32>,
    /// Tačno onoliko mesta koliko i reči, nijedno prazno.
    slots: Vec<(&'a str, u32)>,
}

impl<'a> Map<'a> {
    /// `None` ako se neka reč ponavlja.
    pub fn new(pairs: &[(&'a str, u32)]) -> Option<Self> {
        let all: Vec<u64> = pairs.iter().map(|p| hash(p.0)).collect();
        let count = pairs.len().div_ceil(PER_BUCKET);
        let mut buckets = vec![Vec::new(); count];
        for (i, &h) in all.iter().enumerate() {
            buckets[scale(h, count)].push(i);
        }
        // Najveće prvo, dok je tabela još prazna.
        let mut order: Vec<usize> = (0..count).collect();
        order.sort_by_key(|&b| Reverse(buckets[b].len()));

        let mut seeds = vec![0; count];
        let mut taken = vec![None; pairs.len()];
        let mut free = 0;
        for b in order {
            match buckets[b].as_slice() {
                [] => break,
                // Jedna reč: uzmi prvo slobodno mesto i zapiši ga.
                &[only] => {
                    while taken[free].is_some() {
                        free += 1;
                    }
                    taken[free] = Some(only);
                    seeds[b] = DIRECT | free as u32;
                }
                // Dve iste reči ne razdvaja nijedno seme, pa granica treba.
                keys => {
                    let fits = |&s: &u32| place(keys, s, &all, &mut taken);
                    seeds[b] = (1..1 << 20).find(fits)?;
                }
            }
        }
        // Mesta je koliko i reči, pa su na kraju sva popunjena.
        let mut slots = Vec::with_capacity(pairs.len());
        for i in taken {
            slots.push(pairs[i?]);
        }
        Some(Self { seeds, slots })
    }

    pub fn get(&self, word: &str) -> Option<u32> {
        let h = hash(word);
        let seed = *self.seeds.get(scale(h, self.seeds.len()))?;
        let at = if seed & DIRECT == 0 {
            spot(h, seed, self.slots.len())
        } else {
            (seed ^ DIRECT) as usize
        };
        let (key, value) = self.slots[at];
        // Nepoznata reč uvek padne na nečije mesto, pa poređenje ostaje.
        (key == word).then_some(value)
    }

    /// Broj mesta; jednak je broju reči.
    pub fn places(&self) -> usize {
        self.slots.len()
    }
}

/// Smesti sve reči kante, ili vrati tabelu kakva je bila.
fn place(keys: &[usize], seed: u32, all: &[u64], t: &mut Taken) -> bool {
    let at = |i: usize| spot(all[i], seed, all.len());
    for (done, &i) in keys.iter().enumerate() {
        if t[at(i)].is_some() {
            keys[..done].iter().for_each(|&j| t[at(j)] = None);
            return false;
        }
        t[at(i)] = Some(i);
    }
    true
}
