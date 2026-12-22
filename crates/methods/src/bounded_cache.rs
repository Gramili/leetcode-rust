//! Keš ograničene veličine koji izbacuje najdavnije korišćen zapis (LRU):
//! odgovori API-ja, sličice, pročitani fajlovi, rezultati skupih računa.

use std::collections::HashMap;
use std::hash::Hash;

const NONE: u32 = u32::MAX;

/// Jedan zapis u nizu, sa vezama na susede u redosledu korišćenja.
struct Slot<K, V> {
    key: K,
    value: V,
    newer: u32,
    older: u32,
}

/// Mapa ključ → mesto u nizu, i dvostruko povezana lista kroz isti niz
/// (indeksi umesto pokazivača). `get` i `put` su O(1) u svakom slučaju.
/// Izbačeno mesto se odmah koristi za novi zapis, pa niz nikad ne raste
/// preko kapaciteta.
pub struct LruCache<K, V> {
    capacity: usize,
    place: HashMap<K, u32>,
    slots: Vec<Slot<K, V>>,
    newest: u32,
    oldest: u32,
}

impl<K: Hash + Eq + Clone, V> LruCache<K, V> {
    pub fn new(capacity: usize) -> Self {
        assert!(capacity > 0, "keš mora da primi bar jedan zapis");
        Self {
            capacity,
            place: HashMap::with_capacity(capacity),
            slots: Vec::with_capacity(capacity),
            newest: NONE,
            oldest: NONE,
        }
    }

    /// Izvadi mesto iz liste, ne diraj niz.
    fn unlink(&mut self, at: u32) {
        let (newer, older) = (self.slots[at as usize].newer, self.slots[at as usize].older);
        match newer {
            NONE => self.newest = older,
            n => self.slots[n as usize].older = older,
        }
        match older {
            NONE => self.oldest = newer,
            o => self.slots[o as usize].newer = newer,
        }
    }

    /// Stavi mesto na početak liste, kao najnovije.
    fn push_newest(&mut self, at: u32) {
        self.slots[at as usize].newer = NONE;
        self.slots[at as usize].older = self.newest;
        match self.newest {
            NONE => self.oldest = at,
            n => self.slots[n as usize].newer = at,
        }
        self.newest = at;
    }

    /// Vrednost, i zapis postaje najnoviji. Pogodak mora da osveži red,
    /// inače keš izbacuje baš ono što se stalno čita.
    pub fn get(&mut self, key: &K) -> Option<&V> {
        let at = *self.place.get(key)?;
        self.unlink(at);
        self.push_newest(at);
        Some(&self.slots[at as usize].value)
    }

    /// Upis; vraća izbačen zapis ako ga je bilo. Postojeći ključ se samo
    /// menja i osvežava, i tada niko ne ispada.
    pub fn put(&mut self, key: K, value: V) -> Option<(K, V)> {
        if let Some(&at) = self.place.get(&key) {
            self.slots[at as usize].value = value;
            self.unlink(at);
            self.push_newest(at);
            return None;
        }
        if self.slots.len() < self.capacity {
            let at = self.slots.len() as u32;
            self.slots.push(Slot {
                key: key.clone(),
                value,
                newer: NONE,
                older: NONE,
            });
            self.place.insert(key, at);
            self.push_newest(at);
            return None;
        }
        // Pun keš: najstariji ustupa svoje mesto, i ključ mu ide iz mape.
        let at = self.oldest;
        self.unlink(at);
        let old = std::mem::replace(
            &mut self.slots[at as usize],
            Slot {
                key: key.clone(),
                value,
                newer: NONE,
                older: NONE,
            },
        );
        self.place.remove(&old.key);
        self.place.insert(key, at);
        self.push_newest(at);
        Some((old.key, old.value))
    }

    pub fn len(&self) -> usize {
        self.slots.len()
    }

    pub fn is_empty(&self) -> bool {
        self.slots.is_empty()
    }
}

/// Mali keš (desetak zapisa): niz od najstarijeg ka najnovijem. Svaka
/// naredba je O(n), ali za malo zapisa je to kraće od heširanja.
pub struct SmallLru<K, V> {
    capacity: usize,
    items: Vec<(K, V)>,
}

impl<K: Eq, V> SmallLru<K, V> {
    pub fn new(capacity: usize) -> Self {
        assert!(capacity > 0, "keš mora da primi bar jedan zapis");
        Self {
            capacity,
            items: Vec::with_capacity(capacity),
        }
    }

    pub fn get(&mut self, key: &K) -> Option<&V> {
        let at = self.items.iter().position(|(k, _)| k == key)?;
        // Pogođeni ide na kraj, kao najnoviji.
        self.items[at..].rotate_left(1);
        self.items.last().map(|(_, v)| v)
    }

    pub fn put(&mut self, key: K, value: V) -> Option<(K, V)> {
        if let Some(at) = self.items.iter().position(|(k, _)| *k == key) {
            self.items.remove(at);
            self.items.push((key, value));
            return None;
        }
        let out = (self.items.len() == self.capacity).then(|| self.items.remove(0));
        self.items.push((key, value));
        out
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn leetcode_example() {
        let mut c = LruCache::new(2);
        let mut s = SmallLru::new(2);
        assert_eq!((c.put(1, 1), s.put(1, 1)), (None, None));
        assert_eq!((c.put(2, 2), s.put(2, 2)), (None, None));
        assert_eq!((c.get(&1), s.get(&1)), (Some(&1), Some(&1)));
        // 2 je sad najstariji.
        assert_eq!((c.put(3, 3), s.put(3, 3)), (Some((2, 2)), Some((2, 2))));
        assert_eq!((c.get(&2), s.get(&2)), (None, None));
        // Postojeći ključ: niko ne ispada.
        assert_eq!((c.put(3, 30), s.put(3, 30)), (None, None));
        assert_eq!((c.put(4, 4), s.put(4, 4)), (Some((1, 1)), Some((1, 1))));
        assert_eq!((c.get(&3), s.get(&3)), (Some(&30), Some(&30)));
        assert_eq!(c.len(), 2);
    }

    #[test]
    fn both_agree_on_random_ops() {
        let mut seed = 0x2545_F491_4F6C_DD1D_u64;
        for capacity in 1..12 {
            let (mut c, mut s) = (LruCache::new(capacity), SmallLru::new(capacity));
            for _ in 0..3_000 {
                seed ^= seed << 13;
                seed ^= seed >> 7;
                seed ^= seed << 17;
                let key = (seed >> 3) % 20;
                if seed.is_multiple_of(3) {
                    assert_eq!(c.put(key, seed), s.put(key, seed));
                } else {
                    assert_eq!(c.get(&key), s.get(&key));
                }
            }
        }
    }
}
