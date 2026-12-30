//! Mapa ključ -> broj, i uređen skup parova (broj, ključ).
use std::collections::{BTreeSet, HashMap};
use std::rc::Rc;

pub struct AllOne {
    counts: HashMap<Rc<str>, i32>,
    // Poređano po broju, pa po ključu: krajevi su najmanji i najveći.
    // Tekst ključa postoji jednom, a Rc ga deli sa mapom.
    by_count: BTreeSet<(i32, Rc<str>)>,
}

impl AllOne {
    pub fn new() -> Self {
        AllOne {
            counts: HashMap::new(),
            by_count: BTreeSet::new(),
        }
    }

    pub fn inc(&mut self, key: String) {
        // Postojeći ključ se uzima iz mape, da se tekst ne kopira.
        let known = self.counts.get_key_value(key.as_str());
        let (key, old) = match known {
            Some((key, &old)) => (Rc::clone(key), old),
            None => (Rc::from(key), 0),
        };
        self.change(key, old, old + 1);
    }

    pub fn dec(&mut self, key: String) {
        let known = self.counts.get_key_value(key.as_str());
        if let Some((key, &old)) = known {
            self.change(Rc::clone(key), old, old - 1);
        }
    }

    // Par u skupu se ne menja na mestu: stari izlazi, a novi ulazi.
    fn change(&mut self, key: Rc<str>, old: i32, new: i32) {
        let mut entry = (old, key);
        self.by_count.remove(&entry);
        if new == 0 {
            self.counts.remove(&entry.1);
            return;
        }
        entry.0 = new;
        self.counts.insert(Rc::clone(&entry.1), new);
        self.by_count.insert(entry);
    }

    pub fn get_max_key(&self) -> String {
        let last = self.by_count.last();
        last.map_or(String::new(), |(_, key)| key.to_string())
    }

    pub fn get_min_key(&self) -> String {
        let first = self.by_count.first();
        first.map_or(String::new(), |(_, key)| key.to_string())
    }
}

impl Default for AllOne {
    fn default() -> Self {
        Self::new()
    }
}
