//! Hash array mapped trie: heš ključa je put kroz stablo, po 5 bitova na
//! svakom nivou. Verzije dele sve što izmena nije dirala.

use std::hash::{BuildHasher, Hash, RandomState};
use std::rc::Rc;

/// Toliko bitova heša bira dete; čvor zato ima najviše 32 deteta.
const BITS: u32 = 5;

#[derive(Clone)]
struct Node<K, V> {
    /// Bit broj i je 1 kad dete broj i postoji.
    used: u32,
    /// Samo deca koja postoje, redom po broju.
    slots: Vec<Slot<K, V>>,
}

#[derive(Clone)]
enum Slot<K, V> {
    /// Jedini ključ na ovom putu.
    One(K, V),
    /// Više ključeva kojima je ceo heš isti.
    Same(Rc<Vec<(K, V)>>),
    /// Više ključeva koji se razilaze niže.
    Kid(Rc<Node<K, V>>),
}

/// Kopija mape je nova verzija: deli celo stablo sa starom.
pub struct Hamt<K, V, S = RandomState> {
    root: Rc<Node<K, V>>,
    len: usize,
    hasher: S,
}

impl<K, V> Node<K, V> {
    /// Bit deteta, i njegovo mesto među onima koja postoje.
    fn place(&self, hash: u64) -> (u32, usize) {
        let bit = 1 << (hash % (1 << BITS));
        // Ispred njega je onoliko dece koliko ima jedinica ispod bita.
        (bit, (self.used & (bit - 1)).count_ones() as usize)
    }

    fn visit(&self, visit: &mut impl FnMut(&K, &V)) {
        for slot in &self.slots {
            match slot {
                Slot::One(key, value) => visit(key, value),
                Slot::Same(pairs) => {
                    pairs.iter().for_each(|(k, v)| visit(k, v));
                }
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
            // Deteta nema: upali bit i napravi mu mesto.
            self.used |= bit;
            self.slots.insert(at, Slot::One(key, value));
            return None;
        }
        // Ko je već ovde, i koliki je njegov heš?
        let old = match &mut self.slots[at] {
            Slot::Kid(kid) => {
                // Kopira čvor samo ako ga drži još neka verzija.
                let kid = Rc::make_mut(kid);
                return kid.put((hash, shift + BITS), (key, value), hasher);
            }
            Slot::One(k, v) => {
                if *k == key {
                    return Some(std::mem::replace(v, value));
                }
                let old = hasher.hash_one(&*k);
                if old == hash {
                    let pairs = vec![(k.clone(), v.clone()), (key, value)];
                    self.slots[at] = Slot::Same(Rc::new(pairs));
                    return None;
                }
                old
            }
            Slot::Same(pairs) => {
                let old = hasher.hash_one(&pairs[0].0);
                if old == hash {
                    let pairs = Rc::make_mut(pairs);
                    let mut all = pairs.iter_mut();
                    if let Some((_, v)) = all.find(|pair| pair.0 == key) {
                        return Some(std::mem::replace(v, value));
                    }
                    pairs.push((key, value));
                    return None;
                }
                old
            }
        };
        // Heševi se razlikuju dublje: zatečeni silazi u nov čvor.
        let below = shift + BITS;
        let moved = self.slots.remove(at);
        let mut kid = Node {
            used: 1 << ((old >> below) % (1 << BITS)),
            slots: vec![moved],
        };
        kid.put((hash, below), (key, value), hasher);
        self.slots.insert(at, Slot::Kid(Rc::new(kid)));
        None
    }

    /// Poziva se samo za ključ koji postoji.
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
                let pairs = Rc::make_mut(pairs);
                let i = pairs.iter().position(|pair| pair.0 == *key)?;
                let value = pairs.swap_remove(i).1;
                let one = pairs.len() == 1;
                let last = if one { pairs.pop() } else { None };
                (value, last.map(|(k, v)| Slot::One(k, v)))
            }
            Slot::Kid(kid) => {
                let kid = Rc::make_mut(kid);
                let value = kid.take(hash, shift + BITS, key)?;
                // Ostao je sam, pa se više ni od koga ne razilazi.
                let slot = match kid.slots[..] {
                    [Slot::One(..) | Slot::Same(_)] => kid.slots.pop(),
                    _ => None,
                };
                (value, slot)
            }
        };
        if let Some(slot) = alone {
            // Penje se umesto čvora, kao da obrisanog nikad nije bilo.
            self.slots[at] = slot;
        }
        Some(value)
    }

    /// Koliko čvorova u ovom stablu drugo stablo nema.
    fn fresh(self: &Rc<Self>, old: Option<&Rc<Self>>) -> usize {
        // Ista adresa: ispod je sve isto, i tu se ne silazi.
        if old.is_some_and(|old| Rc::ptr_eq(self, old)) {
            return 0;
        }
        let below = (0..1 << BITS).filter_map(|i| {
            let pair = old.and_then(|old| old.kid(i));
            Some(self.kid(i)?.fresh(pair))
        });
        1 + below.sum::<usize>()
    }

    fn kid(&self, i: u64) -> Option<&Rc<Self>> {
        let (bit, at) = self.place(i);
        match self.slots.get(at) {
            Some(Slot::Kid(kid)) if self.used & bit != 0 => Some(kid),
            _ => None,
        }
    }
}

impl<K: Hash + Eq + Clone, V: Clone> Hamt<K, V> {
    pub fn new() -> Self {
        Self::with_hasher(RandomState::new())
    }
}

impl<K: Hash + Eq + Clone, V: Clone> Default for Hamt<K, V> {
    fn default() -> Self {
        Self::new()
    }
}

impl<K: Hash + Eq + Clone, V: Clone, S: BuildHasher> Hamt<K, V, S> {
    pub fn with_hasher(hasher: S) -> Self {
        let root = Node {
            used: 0,
            slots: Vec::new(),
        };
        Self {
            root: Rc::new(root),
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
                    let pair = pairs.iter().find(|pair| pair.0 == *key);
                    return pair.map(|pair| &pair.1);
                }
            }
            // Sledeći nivo gleda sledećih pet bitova.
            hash >>= BITS;
        }
    }

    /// Vraća staru vrednost, ako je ključ već postojao.
    pub fn insert(&mut self, key: K, value: V) -> Option<V> {
        let hash = self.hasher.hash_one(&key);
        let root = Rc::make_mut(&mut self.root);
        let old = root.put((hash, 0), (key, value), &self.hasher);
        self.len += usize::from(old.is_none());
        old
    }

    pub fn remove(&mut self, key: &K) -> Option<V> {
        // Kad ključa nema, ne sme da se kopira nijedan čvor.
        self.get(key)?;
        self.len -= 1;
        let hash = self.hasher.hash_one(key);
        Rc::make_mut(&mut self.root).take(hash, 0, key)
    }

    pub fn for_each(&self, mut visit: impl FnMut(&K, &V)) {
        self.root.visit(&mut visit);
    }

    /// Koliko čvorova ova verzija ima, a stara nema.
    pub fn new_nodes(&self, old: &Self) -> usize {
        self.root.fresh(Some(&old.root))
    }
}

impl<K, V, S: Clone> Clone for Hamt<K, V, S> {
    /// Nova verzija: adresa istog korena, bez ijednog para.
    fn clone(&self) -> Self {
        Self {
            root: Rc::clone(&self.root),
            len: self.len,
            hasher: self.hasher.clone(),
        }
    }
}
