//! „Da li je ovo već viđeno“ bez čuvanja samih ključeva: odgovor „nije“ je
//! uvek tačan, a „jeste“ je ponekad pogrešno.

use std::f64::consts::LN_2;
use std::hash::{BuildHasher, Hash, RandomState};

/// Bloom filter: nekoliko bitova po ključu. Ne ume da zaboravi ključ.
///
/// `RandomState` je svaki put drugačiji, pa filter važi samo u ovom
/// pokretanju. Za čuvanje na disku daj hešer sa stalnim ključem.
#[derive(Debug, Clone)]
pub struct Seen<S = RandomState> {
    words: Vec<u64>,
    probes: u32,
    hasher: S,
}

impl Seen {
    /// `wrong` je dozvoljen udeo pogrešnih „jeste“ kad se unese `expected`
    /// ključeva; preko toga udeo raste.
    pub fn new(expected: usize, wrong: f64) -> Self {
        Self::with_hasher(expected, wrong, RandomState::new())
    }
}

impl<S: BuildHasher> Seen<S> {
    /// # Panics
    /// Kad `wrong` nije između 0 i 1.
    pub fn with_hasher(expected: usize, wrong: f64, hasher: S) -> Self {
        assert!(wrong > 0.0 && wrong < 1.0, "udeo je između 0 i 1");
        let bits = expected.max(1) as f64 * -wrong.ln() / LN_2 / LN_2;
        let words = vec![0; (bits.ceil() as usize).div_ceil(64)];
        Self::from_words(words, wrong, hasher)
    }

    /// Ceo sadržaj, za čuvanje na disku.
    pub fn words(&self) -> &[u64] {
        &self.words
    }

    /// Sačuvan filter nazad, uz isti `wrong` i hešer koji daje **iste**
    /// heševe kao tada, dakle ne `RandomState`.
    ///
    /// # Panics
    /// Kad `wrong` nije između 0 i 1, ili je sadržaj prazan.
    pub fn from_words(words: Vec<u64>, wrong: f64, hasher: S) -> Self {
        assert!(wrong > 0.0 && wrong < 1.0, "udeo je između 0 i 1");
        assert!(!words.is_empty(), "prazan filter");
        Self {
            words,
            probes: ((-wrong.ln() / LN_2).round() as u32).max(1),
            hasher,
        }
    }

    /// Mesta bitova: jedan heš, pa jednaki koraci.
    fn places(&self, hash: u64) -> impl Iterator<Item = usize> + use<S> {
        let bits = self.words.len() as u128 * 64;
        let step = hash.rotate_left(32).wrapping_mul(0x9E37_79B9_7F4A_7C15) | 1;
        (0..u64::from(self.probes)).map(move |i| {
            let at = hash.wrapping_add(i.wrapping_mul(step));
            ((u128::from(at) * bits) >> 64) as usize
        })
    }

    /// `true` kad je ključ sigurno nov.
    pub fn insert<T: Hash + ?Sized>(&mut self, key: &T) -> bool {
        let mut new = false;
        for at in self.places(self.hasher.hash_one(key)) {
            let bit = 1 << (at % 64);
            new |= self.words[at / 64] & bit == 0;
            self.words[at / 64] |= bit;
        }
        new
    }

    /// `false` je uvek tačno, a `true` znači „verovatno“.
    pub fn contains<T: Hash + ?Sized>(&self, key: &T) -> bool {
        self.places(self.hasher.hash_one(key))
            .all(|at| self.words[at / 64] >> (at % 64) & 1 == 1)
    }
}

/// Cuckoo filter: 16 bitova otiska po mestu, ume i da izbaci ključ.
#[derive(Debug, Clone)]
pub struct SeenRemovable<S = RandomState> {
    buckets: Vec<[u16; 4]>,
    hasher: S,
}

/// Nema mesta: napravi veći filter i unesi sve ključeve ponovo.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Full;

const MOST_MOVES: usize = 500;

impl SeenRemovable {
    pub fn new(expected: usize) -> Self {
        Self::with_hasher(expected, RandomState::new())
    }
}

impl<S: BuildHasher> SeenRemovable<S> {
    pub fn with_hasher(expected: usize, hasher: S) -> Self {
        // Preko 95 % popunjenosti premeštanja postaju duga i ne uspevaju.
        let places = expected + expected / 19 + 1;
        Self {
            buckets: vec![[0; 4]; places.div_ceil(4).next_power_of_two()],
            hasher,
        }
    }

    /// Otisak (nula znači prazno) i prva kanta.
    fn mark<T: Hash + ?Sized>(&self, key: &T) -> (u16, usize) {
        let hash = self.hasher.hash_one(key);
        let mark = ((hash >> 48) as u16).max(1);
        (mark, hash as usize & (self.buckets.len() - 1))
    }

    /// Druga kanta zavisi samo od prve i otiska, pa ključ nije potreban;
    /// ista računica vraća iz druge u prvu.
    fn other(&self, bucket: usize, mark: u16) -> usize {
        let jump = u64::from(mark).wrapping_mul(0x9E37_79B9_7F4A_7C15) >> 32;
        bucket ^ (jump as usize & (self.buckets.len() - 1))
    }

    fn put(&mut self, bucket: usize, mark: u16) -> bool {
        let free = self.buckets[bucket].iter_mut().find(|slot| **slot == 0);
        free.map(|slot| *slot = mark).is_some()
    }

    /// Isti ključ unet dvaput zauzima dva mesta i mora dvaput da se
    /// izbaci. Zato unosi samo ono što zaista nije uneto.
    pub fn insert<T: Hash + ?Sized>(&mut self, key: &T) -> Result<(), Full> {
        let (mut mark, first) = self.mark(key);
        let mut bucket = self.other(first, mark);
        if self.put(first, mark) || self.put(bucket, mark) {
            return Ok(());
        }
        for step in 0..MOST_MOVES {
            // Zatečeni otisak ustupa mesto i ide u svoju drugu kantu.
            std::mem::swap(&mut self.buckets[bucket][step % 4], &mut mark);
            bucket = self.other(bucket, mark);
            if self.put(bucket, mark) {
                return Ok(());
            }
        }
        // Nije uspelo: vrati sve unazad, da se nijedan stari ne izgubi.
        for step in (0..MOST_MOVES).rev() {
            bucket = self.other(bucket, mark);
            std::mem::swap(&mut self.buckets[bucket][step % 4], &mut mark);
        }
        Err(Full)
    }

    /// `false` je uvek tačno, a `true` znači „verovatno“.
    pub fn contains<T: Hash + ?Sized>(&self, key: &T) -> bool {
        let (mark, first) = self.mark(key);
        self.buckets[first].contains(&mark) || self.buckets[self.other(first, mark)].contains(&mark)
    }

    /// Izbaci samo ključ koji je stvarno unet. Tuđ ključ sa istim otiskom
    /// odneo bi pravi, i filter bi za njega posle rekao „nije viđen“.
    pub fn remove<T: Hash + ?Sized>(&mut self, key: &T) -> bool {
        let (mark, first) = self.mark(key);
        for bucket in [first, self.other(first, mark)] {
            let mut slots = self.buckets[bucket].iter_mut();
            if let Some(slot) = slots.find(|slot| **slot == mark) {
                *slot = 0;
                return true;
            }
        }
        false
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;
    use std::hash::{BuildHasherDefault, DefaultHasher};

    /// Isti heš u svakom pokretanju, da i testovi budu ponovljivi.
    type Fixed = BuildHasherDefault<DefaultHasher>;

    #[test]
    fn bloom_never_forgets_and_rarely_lies() {
        for (n, wrong) in [(1, 0.01), (100, 0.1), (20_000, 0.01)] {
            let mut seen = Seen::with_hasher(n, wrong, Fixed::default());
            for i in 0..n {
                seen.insert(&format!("stari {i}"));
            }
            assert!((0..n).all(|i| seen.contains(&format!("stari {i}"))));
            assert!((0..n).all(|i| !seen.insert(&format!("stari {i}"))));
            let seen = Seen::from_words(seen.words().to_vec(), wrong, Fixed::default());
            assert!((0..n).all(|i| seen.contains(&format!("stari {i}"))));
            let lies = (0..20_000).filter(|i| seen.contains(&format!("nov {i}")));
            assert!(lies.count() as f64 <= 20_000.0 * wrong * 1.5, "{n}");
        }
    }

    #[test]
    fn cuckoo_follows_a_real_set() {
        let mut seen = SeenRemovable::with_hasher(2_000, Fixed::default());
        let (mut real, mut x) = (HashSet::new(), 5u64);
        for _ in 0..60_000 {
            x ^= x << 13;
            x ^= x >> 7;
            x ^= x << 17;
            let key = x % 4_000;
            if real.contains(&key) {
                assert!(seen.contains(&key));
                assert!(seen.remove(&key) && real.remove(&key));
            } else if real.len() < 2_000 {
                assert_eq!(seen.insert(&key), Ok(()));
                real.insert(key);
            }
        }
        assert!(real.iter().all(|key| seen.contains(key)));
        let lies = (10_000..60_000u64).filter(|key| seen.contains(key));
        assert!(lies.count() < 30);
    }

    #[test]
    fn full_filter_keeps_what_it_has() {
        let mut seen = SeenRemovable::with_hasher(50, Fixed::default());
        let kept: Vec<u32> = (0..1_000).take_while(|i| seen.insert(i).is_ok()).collect();
        assert!(kept.len() >= 50 && kept.len() < 1_000);
        assert_eq!(seen.insert(&(kept.len() as u32)), Err(Full));
        assert!(kept.iter().all(|i| seen.contains(i)));
    }
}
