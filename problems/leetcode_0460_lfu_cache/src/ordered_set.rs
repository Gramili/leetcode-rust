//! Mapa, i uz nju uređen skup trojki (broj, vreme, ključ). Prva trojka je
//! uvek ona koja sledeća izlazi.
use std::collections::{BTreeSet, HashMap};

struct Entry {
    value: i32,
    count: u32,
    time: u32,
}

pub struct LFUCache {
    entries: HashMap<i32, Entry>,
    // Poređano po broju, pa po vremenu. Vremena se ne ponavljaju, pa
    // ključ ne utiče na redosled: tu je da se zna koga izbaciti.
    order: BTreeSet<(u32, u32, i32)>,
    clock: u32,
    capacity: usize,
}

impl LFUCache {
    pub fn new(capacity: i32) -> Self {
        let capacity = capacity as usize;
        LFUCache {
            entries: HashMap::with_capacity(capacity),
            order: BTreeSet::new(),
            clock: 0,
            capacity,
        }
    }

    pub fn get(&mut self, key: i32) -> i32 {
        self.touch(key, None).unwrap_or(-1)
    }

    pub fn put(&mut self, key: i32, value: i32) {
        // Ako ključ postoji, ovo mu menja vrednost i broj, i to je sve.
        if self.capacity == 0 || self.touch(key, Some(value)).is_some() {
            return;
        }
        if self.entries.len() == self.capacity {
            // Prva trojka: najmanji broj, a kod istog najstarije vreme.
            if let Some((_, _, worst)) = self.order.pop_first() {
                self.entries.remove(&worst);
            }
        }
        self.clock += 1;
        let (count, time) = (1, self.clock);
        self.entries.insert(key, Entry { value, count, time });
        self.order.insert((count, time, key));
    }

    // Jedno korišćenje: stara trojka izlazi, a nova ulazi u skup.
    fn touch(&mut self, key: i32, new_value: Option<i32>) -> Option<i32> {
        let entry = self.entries.get_mut(&key)?;
        self.order.remove(&(entry.count, entry.time, key));
        self.clock += 1;
        entry.count += 1;
        entry.time = self.clock;
        self.order.insert((entry.count, entry.time, key));
        if let Some(value) = new_value {
            entry.value = value;
        }
        Some(entry.value)
    }
}
