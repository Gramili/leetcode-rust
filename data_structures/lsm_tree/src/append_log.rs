/// Zapis je ključ i nova vrednost, a `None` znači „obrisan“.
type Entry = (u64, Option<u64>);

/// Dnevnik: svaka izmena se dopiše na kraj, i ništa se ne menja.
#[derive(Default)]
pub struct Store {
    log: Vec<Entry>,
}

impl Store {
    pub fn insert(&mut self, key: u64, value: u64) {
        // Stara vrednost ostaje gde jeste; nova je samo iza nje.
        self.log.push((key, Some(value)));
    }

    pub fn remove(&mut self, key: u64) {
        // I brisanje je dopisivanje.
        self.log.push((key, None));
    }

    pub fn get(&self, key: u64) -> Option<u64> {
        self.find(key).0
    }

    /// Vrednost, i koliko je zapisa pregledano do odgovora.
    pub fn find(&self, key: u64) -> (Option<u64>, usize) {
        let mut looked = 0;
        // Od kraja, jer za isti ključ važi poslednji zapis.
        for &(k, value) in self.log.iter().rev() {
            looked += 1;
            if k == key {
                return (value, looked);
            }
        }
        (None, looked)
    }
}
