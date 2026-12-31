//! Jedna mapa za sve verzije: uz svaki ključ stoji istorija njegovih
//! vrednosti. Verzija je samo redni broj.

use std::collections::HashMap;
use std::hash::Hash;
use std::mem;

pub struct History<K, V> {
    /// Uz ključ: od koje verzije važi, i šta. `None` znači obrisan.
    log: HashMap<K, Vec<(usize, Option<V>)>>,
    /// Broj koji će dobiti sledeća sačuvana verzija.
    version: usize,
}

impl<K: Hash + Eq + Clone, V: Clone> History<K, V> {
    pub fn new(now: HashMap<K, V>) -> Self {
        let first = |(key, value)| (key, vec![(0, Some(value))]);
        Self {
            log: now.into_iter().map(first).collect(),
            version: 0,
        }
    }

    /// Čuva sadašnje stanje i vraća redni broj te verzije.
    pub fn save(&mut self) -> usize {
        // Ništa se ne kopira. Sledeće izmene dobijaju veći broj.
        self.version += 1;
        self.version - 1
    }

    pub fn insert(&mut self, key: K, value: V) -> Option<V> {
        let list = self.log.entry(key).or_default();
        write(list, self.version, Some(value))
    }

    pub fn remove(&mut self, key: &K) -> Option<V> {
        let list = self.log.get_mut(key)?;
        // Ključ koga ionako nema ne treba da dobije još jedan zapis.
        list.last()?.1.as_ref()?;
        write(list, self.version, None)
    }

    pub fn get(&self, key: &K) -> Option<&V> {
        self.log.get(key)?.last()?.1.as_ref()
    }

    /// Čita iz sačuvane verzije.
    pub fn get_at(&self, version: usize, key: &K) -> Option<&V> {
        if version >= self.version {
            return None;
        }
        let list = self.log.get(key)?;
        // Važi poslednji zapis koji nije mlađi od te verzije.
        let count = list.partition_point(|change| change.0 <= version);
        list[..count].last()?.1.as_ref()
    }

    /// Nastavlja od stare verzije; ona i dalje ostaje sačuvana.
    pub fn restore(&mut self, version: usize) {
        // Ko se posle menjao, ne piše nigde: prolazi se kroz sve ključeve.
        for list in self.log.values_mut() {
            let count = list.partition_point(|c| c.0 <= version);
            if count < list.len() {
                let old = list[..count].last();
                let old = old.and_then(|change| change.1.clone());
                write(list, self.version, old);
            }
        }
    }

    /// Prolazi kroz sve parove sadašnjeg stanja.
    pub fn for_each(&self, mut visit: impl FnMut(&K, &V)) {
        for (key, list) in &self.log {
            if let Some((_, Some(value))) = list.last() {
                visit(key, value);
            }
        }
    }

    /// Zaboravlja sve verzije, a sadašnje stanje ostaje.
    pub fn forget(&mut self) {
        self.log.retain(|_, list| {
            // Ostaje samo poslednji zapis, i to ako ključ postoji.
            list.drain(..list.len() - 1);
            list[0].0 = 0;
            list[0].1.is_some()
        });
        self.version = 0;
    }
}

/// Upisuje šta važi od verzije `version`, i vraća šta je važilo do sada.
fn write<V: Clone>(
    list: &mut Vec<(usize, Option<V>)>,
    version: usize,
    value: Option<V>,
) -> Option<V> {
    match list.last_mut() {
        // Od poslednjeg čuvanja je već menjan: isti zapis se prepiše.
        Some(last) if last.0 == version => mem::replace(&mut last.1, value),
        last => {
            let old = last.and_then(|change| change.1.clone());
            list.push((version, value));
            old
        }
    }
}
