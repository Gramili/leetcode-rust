// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "arena_list": "use std::collections::HashMap;\n\n// Čvor liste; prev i next su indeksi u nizu nodes.\nstruct Node {\n    key: i32,\n    value: i32,\n    prev: usize,\n    next: usize,\n}\n\npub struct LRUCache {\n    // Ključ -> indeks njegovog čvora u nizu nodes.\n    map: HashMap<i32, usize>,\n    // nodes[0] je čuvar. Lista je zatvorena u krug: posle čuvara je\n    // najdavnije korišćen čvor, a pred njim najskorije korišćen.\n    nodes: Vec<Node>,\n    capacity: usize,\n}\n\nimpl LRUCache {\n    pub fn new(capacity: i32) -> Self {\n        let capacity = capacity as usize;\n        let mut nodes = Vec::with_capacity(capacity + 1);\n        let guard = Node {\n            key: 0,\n            value: 0,\n            prev: 0,\n            next: 0,\n        };\n        nodes.push(guard);\n        LRUCache {\n            map: HashMap::with_capacity(capacity),\n            nodes,\n            capacity,\n        }\n    }\n\n    // Vadi čvor iz liste: njegove komšije se povežu jedna sa drugom.\n    fn unlink(&mut self, at: usize) {\n        let (prev, next) = (self.nodes[at].prev, self.nodes[at].next);\n        self.nodes[prev].next = next;\n        self.nodes[next].prev = prev;\n    }\n\n    // Ubacuje čvor na kraj, odmah pred čuvara: sada je najskoriji.\n    fn push_back(&mut self, at: usize) {\n        let newest = self.nodes[0].prev;\n        self.nodes[at].prev = newest;\n        self.nodes[at].next = 0;\n        self.nodes[newest].next = at;\n        self.nodes[0].prev = at;\n    }\n\n    pub fn get(&mut self, key: i32) -> i32 {\n        let Some(&at) = self.map.get(&key) else {\n            return -1;\n        };\n        self.unlink(at);\n        self.push_back(at);\n        self.nodes[at].value\n    }\n\n    pub fn put(&mut self, key: i32, value: i32) {\n        if let Some(&at) = self.map.get(&key) {\n            // Postojeći ključ: nova vrednost, i čvor ide na kraj.\n            self.nodes[at].value = value;\n            self.unlink(at);\n            self.push_back(at);\n            return;\n        }\n        let at = if self.nodes.len() <= self.capacity {\n            // Ima neiskorišćenih mesta: nov čvor ide na kraj niza.\n            self.nodes.push(Node {\n                key,\n                value,\n                prev: 0,\n                next: 0,\n            });\n            self.nodes.len() - 1\n        } else {\n            // Pun keš: mesto najdavnije korišćenog čvora se preuzima.\n            let oldest = self.nodes[0].next;\n            self.unlink(oldest);\n            self.map.remove(&self.nodes[oldest].key);\n            self.nodes[oldest].key = key;\n            self.nodes[oldest].value = value;\n            oldest\n        };\n        self.map.insert(key, at);\n        self.push_back(at);\n    }\n}\n",
  "btree_stamps": "use std::collections::{BTreeMap, HashMap};\n\npub struct LRUCache {\n    // Ključ -> (vrednost, oznaka poslednjeg korišćenja).\n    values: HashMap<i32, (i32, u64)>,\n    // Oznaka -> ključ; prvi u stablu je najdavnije korišćen.\n    by_time: BTreeMap<u64, i32>,\n    // Raste za jedan pri svakom korišćenju; nikad se ne ponavlja.\n    clock: u64,\n    capacity: usize,\n}\n\nimpl LRUCache {\n    pub fn new(capacity: i32) -> Self {\n        let capacity = capacity as usize;\n        LRUCache {\n            values: HashMap::with_capacity(capacity),\n            by_time: BTreeMap::new(),\n            clock: 0,\n            capacity,\n        }\n    }\n\n    // Ključ dobija novu, najveću oznaku; stara se briše iz stabla.\n    fn touch(&mut self, key: i32, value: i32) {\n        self.clock += 1;\n        let previous = self.values.insert(key, (value, self.clock));\n        if let Some((_, stamp)) = previous {\n            self.by_time.remove(&stamp);\n        }\n        self.by_time.insert(self.clock, key);\n    }\n\n    pub fn get(&mut self, key: i32) -> i32 {\n        let Some(&(value, _)) = self.values.get(&key) else {\n            return -1;\n        };\n        self.touch(key, value);\n        value\n    }\n\n    pub fn put(&mut self, key: i32, value: i32) {\n        let is_new = !self.values.contains_key(&key);\n        if is_new && self.values.len() == self.capacity {\n            // Najmanja oznaka pripada najdavnije korišćenom ključu.\n            if let Some((_, oldest)) = self.by_time.pop_first() {\n                self.values.remove(&oldest);\n            }\n        }\n        self.touch(key, value);\n    }\n}\n",
  "deque_lazy": "use std::collections::{HashMap, VecDeque};\n\npub struct LRUCache {\n    // Ključ -> (vrednost, oznaka poslednjeg korišćenja).\n    values: HashMap<i32, (i32, u64)>,\n    // Svako korišćenje dodaje (ključ, oznaka) na kraj reda. Zapis važi\n    // samo dok mu se oznaka slaže sa oznakom u mapi.\n    uses: VecDeque<(i32, u64)>,\n    clock: u64,\n    capacity: usize,\n}\n\nimpl LRUCache {\n    pub fn new(capacity: i32) -> Self {\n        let capacity = capacity as usize;\n        LRUCache {\n            values: HashMap::with_capacity(capacity),\n            uses: VecDeque::with_capacity(2 * capacity + 1),\n            clock: 0,\n            capacity,\n        }\n    }\n\n    // Novo korišćenje: nova oznaka u mapi i nov zapis na kraju reda.\n    fn touch(&mut self, key: i32, value: i32) {\n        self.clock += 1;\n        self.values.insert(key, (value, self.clock));\n        self.uses.push_back((key, self.clock));\n        // Red sme da bude najviše dva puta duži od keša. Tada se\n        // zastareli zapisi izbace svi odjednom, pa ostane po jedan.\n        if self.uses.len() > 2 * self.capacity {\n            let values = &self.values;\n            self.uses\n                .retain(|(k, t)| values.get(k).is_some_and(|v| v.1 == *t));\n        }\n    }\n\n    pub fn get(&mut self, key: i32) -> i32 {\n        let Some(&(value, _)) = self.values.get(&key) else {\n            return -1;\n        };\n        self.touch(key, value);\n        value\n    }\n\n    pub fn put(&mut self, key: i32, value: i32) {\n        let is_new = !self.values.contains_key(&key);\n        if is_new && self.values.len() == self.capacity {\n            // Sa početka reda se skidaju zapisi dok se ne nađe važeći:\n            // on je najdavnije korišćen ključ.\n            while let Some((k, t)) = self.uses.pop_front() {\n                if self.values.get(&k).is_some_and(|v| v.1 == t) {\n                    self.values.remove(&k);\n                    break;\n                }\n            }\n        }\n        self.touch(key, value);\n    }\n}\n",
  "linear_vec": "pub struct LRUCache {\n    // Parovi (ključ, vrednost); na kraju je najskorije korišćen.\n    entries: Vec<(i32, i32)>,\n    capacity: usize,\n}\n\nimpl LRUCache {\n    pub fn new(capacity: i32) -> Self {\n        let capacity = capacity as usize;\n        LRUCache {\n            entries: Vec::with_capacity(capacity),\n            capacity,\n        }\n    }\n\n    pub fn get(&mut self, key: i32) -> i32 {\n        // Traži se od kraja: skoro korišćeni ključevi se nađu brže.\n        let found = self.entries.iter().rposition(|&(k, _)| k == key);\n        let Some(at) = found else {\n            return -1;\n        };\n        // Pogodak se seli na kraj, jer je sada najskorije korišćen.\n        let entry = self.entries.remove(at);\n        self.entries.push(entry);\n        entry.1\n    }\n\n    pub fn put(&mut self, key: i32, value: i32) {\n        let old = self.entries.iter().rposition(|&(k, _)| k == key);\n        if let Some(at) = old {\n            // Ključ već postoji: stari par se vadi, a novi ide na kraj.\n            self.entries.remove(at);\n        } else if self.entries.len() == self.capacity {\n            // Pun keš: izbacuje se prvi par, najdavnije korišćen.\n            self.entries.remove(0);\n        }\n        self.entries.push((key, value));\n    }\n}\n"
 },
 "bench": {
  "mixed": [
   {
    "n": 1,
    "linear_vec": 15.2,
    "btree_stamps": 68.6,
    "deque_lazy": 63.1,
    "arena_list": 40.1
   },
   {
    "n": 3,
    "linear_vec": 16.9,
    "btree_stamps": 74.9,
    "deque_lazy": 66.6,
    "arena_list": 40.7
   },
   {
    "n": 10,
    "linear_vec": 22.4,
    "btree_stamps": 84.5,
    "deque_lazy": 67.5,
    "arena_list": 40.9
   },
   {
    "n": 30,
    "linear_vec": 41.3,
    "btree_stamps": 116.9,
    "deque_lazy": 68,
    "arena_list": 43.6
   },
   {
    "n": 100,
    "linear_vec": 96.8,
    "btree_stamps": 137.8,
    "deque_lazy": 63.4,
    "arena_list": 42.3
   },
   {
    "n": 300,
    "linear_vec": 247.1,
    "btree_stamps": 150.6,
    "deque_lazy": 67.4,
    "arena_list": 47.9
   },
   {
    "n": 1000,
    "linear_vec": 746.4,
    "btree_stamps": 153.9,
    "deque_lazy": 62.3,
    "arena_list": 44.1
   },
   {
    "n": 3000,
    "linear_vec": 1910.5,
    "btree_stamps": 156.4,
    "deque_lazy": 66.8,
    "arena_list": 47.5
   }
  ],
  "scan": [
   {
    "n": 1,
    "linear_vec": 6.7,
    "btree_stamps": 51.6,
    "deque_lazy": 41.9,
    "arena_list": 39.2
   },
   {
    "n": 3,
    "linear_vec": 7.9,
    "btree_stamps": 52.7,
    "deque_lazy": 42.4,
    "arena_list": 39
   },
   {
    "n": 10,
    "linear_vec": 14.5,
    "btree_stamps": 60.6,
    "deque_lazy": 41.7,
    "arena_list": 39.5
   },
   {
    "n": 30,
    "linear_vec": 35.3,
    "btree_stamps": 64.3,
    "deque_lazy": 43.6,
    "arena_list": 40.9
   },
   {
    "n": 100,
    "linear_vec": 110.8,
    "btree_stamps": 77.3,
    "deque_lazy": 45.6,
    "arena_list": 44.9
   },
   {
    "n": 300,
    "linear_vec": 310.8,
    "btree_stamps": 78.6,
    "deque_lazy": 44.8,
    "arena_list": 41.1
   },
   {
    "n": 1000,
    "linear_vec": 954.9,
    "btree_stamps": 85.9,
    "deque_lazy": 42.8,
    "arena_list": 41.6
   },
   {
    "n": 3000,
    "linear_vec": 2506.3,
    "btree_stamps": 87.9,
    "deque_lazy": 43.2,
    "arena_list": 42
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "LRU cache",
     "lru-kes.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Dummy head node",
     "cuvar-na-pocetku-liste.html"
    ],
    [
     "Lazy deletion",
     "lenjo-brisanje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Balanced tree",
     "uravnotezeno-stablo.html"
    ],
    [
     "Doubly linked list",
     "dvostruko-povezana-lista.html"
    ],
    [
     "HashMap",
     "hashmap.html"
    ],
    [
     "Linked list",
     "povezana-lista.html"
    ],
    [
     "LRU cache",
     "lru-kes.html"
    ],
    [
     "VecDeque",
     "vecdeque.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "retain",
     "retain.html"
    ],
    [
     "rposition",
     "rposition.html"
    ],
    [
     "Vec::remove",
     "vec-remove.html"
    ]
   ]
  ]
 ]
};
