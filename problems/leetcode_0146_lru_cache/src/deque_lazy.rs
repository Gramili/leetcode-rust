//! HashMap ključ -> (vrednost, oznaka) i red svih korišćenja. Zastareli
//! zapisi u redu se ne brišu odmah, nego se preskoče kad dođu na red.
use std::collections::{HashMap, VecDeque};

pub struct LRUCache {
    // Ključ -> (vrednost, oznaka poslednjeg korišćenja).
    values: HashMap<i32, (i32, u64)>,
    // Svako korišćenje dodaje (ključ, oznaka) na kraj reda. Zapis važi
    // samo dok mu se oznaka slaže sa oznakom u mapi.
    uses: VecDeque<(i32, u64)>,
    clock: u64,
    capacity: usize,
}

impl LRUCache {
    pub fn new(capacity: i32) -> Self {
        let capacity = capacity as usize;
        LRUCache {
            values: HashMap::with_capacity(capacity),
            uses: VecDeque::with_capacity(2 * capacity + 1),
            clock: 0,
            capacity,
        }
    }

    // Novo korišćenje: nova oznaka u mapi i nov zapis na kraju reda.
    fn touch(&mut self, key: i32, value: i32) {
        self.clock += 1;
        self.values.insert(key, (value, self.clock));
        self.uses.push_back((key, self.clock));
        // Red sme da bude najviše dva puta duži od keša. Tada se
        // zastareli zapisi izbace svi odjednom, pa ostane po jedan.
        if self.uses.len() > 2 * self.capacity {
            let values = &self.values;
            self.uses
                .retain(|(k, t)| values.get(k).is_some_and(|v| v.1 == *t));
        }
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
            // Sa početka reda se skidaju zapisi dok se ne nađe važeći:
            // on je najdavnije korišćen ključ.
            while let Some((k, t)) = self.uses.pop_front() {
                if self.values.get(&k).is_some_and(|v| v.1 == t) {
                    self.values.remove(&k);
                    break;
                }
            }
        }
        self.touch(key, value);
    }
}
