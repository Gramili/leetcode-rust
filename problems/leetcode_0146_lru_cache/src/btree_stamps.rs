//! HashMap ključ -> (vrednost, oznaka vremena) i BTreeMap oznaka -> ključ.
use std::collections::{BTreeMap, HashMap};

pub struct LRUCache {
    // Ključ -> (vrednost, oznaka poslednjeg korišćenja).
    values: HashMap<i32, (i32, u64)>,
    // Oznaka -> ključ; prvi u stablu je najdavnije korišćen.
    by_time: BTreeMap<u64, i32>,
    // Raste za jedan pri svakom korišćenju; nikad se ne ponavlja.
    clock: u64,
    capacity: usize,
}

impl LRUCache {
    pub fn new(capacity: i32) -> Self {
        let capacity = capacity as usize;
        LRUCache {
            values: HashMap::with_capacity(capacity),
            by_time: BTreeMap::new(),
            clock: 0,
            capacity,
        }
    }

    // Ključ dobija novu, najveću oznaku; stara se briše iz stabla.
    fn touch(&mut self, key: i32, value: i32) {
        self.clock += 1;
        let previous = self.values.insert(key, (value, self.clock));
        if let Some((_, stamp)) = previous {
            self.by_time.remove(&stamp);
        }
        self.by_time.insert(self.clock, key);
    }

    pub fn get(&mut self, key: i32) -> i32 {
        let Some(&(value, _)) = self.values.get(&key) else {
            return -1;
        };
        self.touch(key, value);
        value
    }

    pub fn put(&mut self, key: i32, value: i32) {
        let is_new = !self.values.contains_key(&key);
        if is_new && self.values.len() == self.capacity {
            // Najmanja oznaka pripada najdavnije korišćenom ključu.
            if let Some((_, oldest)) = self.by_time.pop_first() {
                self.values.remove(&oldest);
            }
        }
        self.touch(key, value);
    }
}
