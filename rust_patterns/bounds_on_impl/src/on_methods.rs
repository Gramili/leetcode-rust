use std::collections::HashMap;
use std::collections::hash_map::Entry;
use std::hash::Hash;

/// Pamti dobijene vrednosti i broji koliko puta je to pomoglo.
pub struct Cache<K, V> {
    entries: HashMap<K, V>,
    asked: u32,
    hits: u32,
}

// Za ovo ključ ne mora da ume ništa.
impl<K, V> Cache<K, V> {
    pub fn empty() -> Self {
        // Prazna mapa ne pita ključ ni za šta.
        let entries = HashMap::new();
        Cache {
            entries,
            asked: 0,
            hits: 0,
        }
    }

    /// Koliko je zapamćeno pomoglo, i koliko je puta traženo.
    pub fn counts(&self) -> (u32, u32) {
        (self.hits, self.asked)
    }
}

// Samo traženje ima uslov, jer ga samo ono i koristi.
impl<K: Hash + Eq, V> Cache<K, V> {
    /// Vrednost iz mape; ako je nema, pita se `ask` i zapamti odgovor.
    pub fn get_or_ask(&mut self, key: K, ask: impl FnOnce(&K) -> V) -> &V {
        self.asked += 1;
        // Jedino mesto gde se ključ hešira i poredi.
        match self.entries.entry(key) {
            Entry::Occupied(known) => {
                self.hits += 1;
                known.into_mut()
            }
            Entry::Vacant(place) => {
                let value = ask(place.key());
                place.insert(value)
            }
        }
    }
}

/// Kasa: njen broj i cene koje je već pitala.
pub struct Till<K, V> {
    number: u32,
    cache: Cache<K, V>,
}

impl<K, V> Till<K, V> {
    pub fn new(number: u32) -> Self {
        let cache = Cache::empty();
        Till { number, cache }
    }
}

impl<K: Hash + Eq, V> Till<K, V> {
    pub fn price(&mut self, key: K, ask: impl FnOnce(&K) -> V) -> &V {
        self.cache.get_or_ask(key, ask)
    }
}

/// Čita dva broja, i to piše i u potpisu: `K` je bilo šta.
pub fn report<K, V>(till: &Till<K, V>) -> String {
    let (hits, asked) = till.cache.counts();
    format!("kasa {}: iz pamćenja {hits} od {asked}", till.number)
}

/// Centrala: cena zavisi samo od naziva, da bi ishod bio ponovljiv.
fn center(name: &&str) -> u32 {
    40 + 15 * name.chars().count() as u32
}

/// Jedan dan na kasi: ukupan iznos, pa izveštaj.
pub fn run(number: u32, requests: &[&str]) -> String {
    let mut till = Till::new(number);
    let mut total = 0;
    for &name in requests {
        total += till.price(name, center);
    }
    format!("{total} din; {}", report(&till))
}
