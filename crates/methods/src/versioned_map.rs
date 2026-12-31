//! Mapa čija je kopija trenutna: stara i nova verzija dele sve što izmena
//! nije dirala (hash array mapped trie).

use std::hash::{BuildHasher, Hash, RandomState};
use std::sync::Arc;

/// Toliko bitova heša bira dete; čvor ima najviše 32 deteta.
const BITS: u32 = 5;

#[derive(Debug, Clone)]
struct Node<K, V> {
    /// Bit broj i je 1 kad dete broj i postoji.
    used: u32,
    /// Samo deca koja postoje, redom po broju.
    slots: Vec<Slot<K, V>>,
}

#[derive(Debug, Clone)]
enum Slot<K, V> {
    One(K, V),
    /// Više ključeva kojima je ceo heš isti.
    Same(Arc<Vec<(K, V)>>),
    /// Više ključeva koji se razilaze niže.
    Kid(Arc<Node<K, V>>),
}

/// `clone()` je nova verzija i ne kopira nijedan par. Verzije su potpuno
/// samostalne, i smeju u različite niti.
#[derive(Debug)]
pub struct VersionedMap<K, V, S = RandomState> {
    root: Arc<Node<K, V>>,
    len: usize,
    hasher: S,
}

impl<K, V, S: Clone> Clone for VersionedMap<K, V, S> {
    fn clone(&self) -> Self {
        Self {
            root: Arc::clone(&self.root),
            len: self.len,
            hasher: self.hasher.clone(),
        }
    }
}

impl<K, V> Node<K, V> {
    /// Bit deteta, i njegovo mesto među onima koja postoje.
    fn place(&self, hash: u64) -> (u32, usize) {
        let bit = 1 << (hash % (1 << BITS));
        (bit, (self.used & (bit - 1)).count_ones() as usize)
    }

    fn visit(&self, visit: &mut impl FnMut(&K, &V)) {
        for slot in &self.slots {
            match slot {
                Slot::One(key, value) => visit(key, value),
                Slot::Same(pairs) => pairs.iter().for_each(|(k, v)| visit(k, v)),
                Slot::Kid(kid) => kid.visit(visit),
            }
        }
    }
}

impl<K: Hash + Eq + Clone, V: Clone> Node<K, V> {
    fn put<S: BuildHasher>(
        &mut self,
        (hash, shift): (u64, u32),
        (key, value): (K, V),
        hasher: &S,
    ) -> Option<V> {
        let (bit, at) = self.place(hash >> shift);
        if self.used & bit == 0 {
            self.used |= bit;
            self.slots.insert(at, Slot::One(key, value));
            return None;
        }
        let old = match &mut self.slots[at] {
            Slot::Kid(kid) => {
                // Čvor se kopira samo ako ga drži još neka verzija.
                let kid = Arc::make_mut(kid);
                return kid.put((hash, shift + BITS), (key, value), hasher);
            }
            Slot::One(k, v) => {
                if *k == key {
                    return Some(std::mem::replace(v, value));
                }
                let old = hasher.hash_one(&*k);
                if old == hash {
                    let pairs = vec![(k.clone(), v.clone()), (key, value)];
                    self.slots[at] = Slot::Same(Arc::new(pairs));
                    return None;
                }
                old
            }
            Slot::Same(pairs) => {
                let old = hasher.hash_one(&pairs[0].0);
                if old == hash {
                    let pairs = Arc::make_mut(pairs);
                    if let Some((_, v)) = pairs.iter_mut().find(|pair| pair.0 == key) {
                        return Some(std::mem::replace(v, value));
                    }
                    pairs.push((key, value));
                    return None;
                }
                old
            }
        };
        // Heševi se razlikuju tek dublje: zatečeni silazi u nov čvor.
        let below = shift + BITS;
        let mut kid = Node {
            used: 1 << ((old >> below) % (1 << BITS)),
            slots: vec![self.slots.remove(at)],
        };
        kid.put((hash, below), (key, value), hasher);
        self.slots.insert(at, Slot::Kid(Arc::new(kid)));
        None
    }

    /// Samo za ključ koji postoji.
    fn take(&mut self, hash: u64, shift: u32, key: &K) -> Option<V> {
        let (bit, at) = self.place(hash >> shift);
        let (value, alone) = match &mut self.slots[at] {
            Slot::One(..) => {
                self.used &= !bit;
                return match self.slots.remove(at) {
                    Slot::One(_, value) => Some(value),
                    _ => None,
                };
            }
            Slot::Same(pairs) => {
                let pairs = Arc::make_mut(pairs);
                let i = pairs.iter().position(|pair| pair.0 == *key)?;
                let value = pairs.swap_remove(i).1;
                let one = pairs.len() == 1;
                let last = if one { pairs.pop() } else { None };
                (value, last.map(|(k, v)| Slot::One(k, v)))
            }
            Slot::Kid(kid) => {
                let kid = Arc::make_mut(kid);
                let value = kid.take(hash, shift + BITS, key)?;
                let slot = match kid.slots[..] {
                    [Slot::One(..) | Slot::Same(_)] => kid.slots.pop(),
                    _ => None,
                };
                (value, slot)
            }
        };
        if let Some(slot) = alone {
            // Ostao je sam, pa se penje umesto čvora.
            self.slots[at] = slot;
        }
        Some(value)
    }
}

impl<K: Hash + Eq + Clone, V: Clone> VersionedMap<K, V> {
    pub fn new() -> Self {
        Self::with_hasher(RandomState::new())
    }
}

impl<K: Hash + Eq + Clone, V: Clone> Default for VersionedMap<K, V> {
    fn default() -> Self {
        Self::new()
    }
}

impl<K: Hash + Eq + Clone, V: Clone> FromIterator<(K, V)> for VersionedMap<K, V> {
    fn from_iter<I: IntoIterator<Item = (K, V)>>(pairs: I) -> Self {
        let mut map = Self::new();
        for (key, value) in pairs {
            map.insert(key, value);
        }
        map
    }
}

impl<K: Hash + Eq + Clone, V: Clone, S: BuildHasher> VersionedMap<K, V, S> {
    pub fn with_hasher(hasher: S) -> Self {
        let root = Node {
            used: 0,
            slots: Vec::new(),
        };
        Self {
            root: Arc::new(root),
            len: 0,
            hasher,
        }
    }

    pub fn len(&self) -> usize {
        self.len
    }

    pub fn is_empty(&self) -> bool {
        self.len == 0
    }

    pub fn get(&self, key: &K) -> Option<&V> {
        let mut hash = self.hasher.hash_one(key);
        let mut node = &self.root;
        loop {
            let (bit, at) = node.place(hash);
            if node.used & bit == 0 {
                return None;
            }
            match &node.slots[at] {
                Slot::Kid(kid) => node = kid,
                Slot::One(k, value) => return (k == key).then_some(value),
                Slot::Same(pairs) => {
                    return pairs.iter().find(|pair| pair.0 == *key).map(|pair| &pair.1);
                }
            }
            hash >>= BITS;
        }
    }

    /// Vraća staru vrednost, ako je ključ već postojao.
    pub fn insert(&mut self, key: K, value: V) -> Option<V> {
        let hash = self.hasher.hash_one(&key);
        let root = Arc::make_mut(&mut self.root);
        let old = root.put((hash, 0), (key, value), &self.hasher);
        self.len += usize::from(old.is_none());
        old
    }

    pub fn remove(&mut self, key: &K) -> Option<V> {
        // Kad ključa nema, ne sme da se kopira nijedan čvor.
        self.get(key)?;
        self.len -= 1;
        let hash = self.hasher.hash_one(key);
        Arc::make_mut(&mut self.root).take(hash, 0, key)
    }

    /// Svi parovi, bez određenog reda.
    pub fn for_each(&self, mut visit: impl FnMut(&K, &V)) {
        self.root.visit(&mut visit);
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashMap;
    use std::hash::Hasher;

    /// Samo osam različitih heševa, da se ključevi stalno sudaraju.
    #[derive(Clone, Default)]
    struct Bad;
    struct BadHasher(u64);
    impl Hasher for BadHasher {
        fn write(&mut self, bytes: &[u8]) {
            self.0 = u64::from(bytes[0] % 8) << 40;
        }
        fn finish(&self) -> u64 {
            self.0
        }
    }
    impl BuildHasher for Bad {
        type Hasher = BadHasher;
        fn build_hasher(&self) -> BadHasher {
            BadHasher(0)
        }
    }

    fn same<S: BuildHasher>(map: &VersionedMap<u32, u32, S>, want: &HashMap<u32, u32>) {
        let mut all = HashMap::new();
        map.for_each(|&k, &v| assert_eq!(all.insert(k, v), None));
        assert_eq!(&all, want);
        assert_eq!(map.len(), want.len());
        assert!((0..70).all(|k| map.get(&k) == want.get(&k)));
    }

    fn follow<S: BuildHasher + Clone>(mut now: VersionedMap<u32, u32, S>) {
        let (mut real, mut saved, mut x) = (HashMap::new(), Vec::new(), 11u32);
        for step in 0..4_000 {
            x ^= x << 13;
            x ^= x >> 17;
            x ^= x << 5;
            let key = x % 60;
            if x >> 8 & 1 == 0 {
                assert_eq!(now.insert(key, step), real.insert(key, step));
            } else {
                assert_eq!(now.remove(&key), real.remove(&key));
            }
            if step % 100 == 0 {
                saved.push((now.clone(), real.clone()));
            }
        }
        same(&now, &real);
        // Nijedna kasnija izmena nije dirnula ranije verzije.
        saved.iter().for_each(|(map, want)| same(map, want));
    }

    #[test]
    fn every_version_stays_as_it_was() {
        follow(VersionedMap::new());
        follow(VersionedMap::with_hasher(Bad));
    }

    #[test]
    fn versions_cross_threads() {
        let mut now: VersionedMap<u32, u32> = (0..100).map(|k| (k, k)).collect();
        let old = now.clone();
        let reader = std::thread::spawn(move || (0..100).all(|k| old.get(&k) == Some(&k)));
        for k in 0..100 {
            now.insert(k, 0);
        }
        assert!(reader.join().unwrap());
        assert_eq!(now.get(&5), Some(&0));
    }
}
