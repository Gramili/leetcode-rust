//! Samo mapa: uz vrednost stoje broj korišćenja i vreme poslednjeg. Koga
//! izbaciti saznaje se prolazom kroz sve.
use std::collections::HashMap;

struct Entry {
    value: i32,
    count: u32,
    // Vreme poslednjeg korišćenja; manje znači davnije.
    time: u32,
}

pub struct LFUCache {
    entries: HashMap<i32, Entry>,
    // Raste pri svakom korišćenju, pa se vremena ne ponavljaju.
    clock: u32,
    capacity: usize,
}

impl LFUCache {
    pub fn new(capacity: i32) -> Self {
        let capacity = capacity as usize;
        LFUCache {
            entries: HashMap::with_capacity(capacity),
            clock: 0,
            capacity,
        }
    }

    pub fn get(&mut self, key: i32) -> i32 {
        let Some(entry) = self.entries.get_mut(&key) else {
            return -1;
        };
        self.clock += 1;
        entry.count += 1;
        entry.time = self.clock;
        entry.value
    }

    pub fn put(&mut self, key: i32, value: i32) {
        if self.capacity == 0 {
            return;
        }
        self.clock += 1;
        if let Some(entry) = self.entries.get_mut(&key) {
            // Upis u postojeći ključ je takođe korišćenje.
            entry.value = value;
            entry.count += 1;
            entry.time = self.clock;
            return;
        }
        if self.entries.len() == self.capacity {
            // Najređi izlazi, a među jednakima najdavnije korišćen.
            let all = self.entries.iter();
            let worst = all.min_by_key(|(_, e)| (e.count, e.time));
            if let Some((&worst, _)) = worst {
                self.entries.remove(&worst);
            }
        }
        let time = self.clock;
        let entry = Entry {
            value,
            count: 1,
            time,
        };
        self.entries.insert(key, entry);
    }
}
