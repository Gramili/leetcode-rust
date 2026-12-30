// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "count_lists": "use std::collections::HashMap;\n\nstruct Entry {\n    key: i32,\n    value: i32,\n    count: usize,\n}\n\n#[derive(Clone, Copy)]\nstruct Link {\n    prev: usize,\n    next: usize,\n}\n\npub struct LFUCache {\n    // Ključ -> njegovo mesto u nizu entries.\n    map: HashMap<i32, usize>,\n    entries: Vec<Entry>,\n    // Prvih capacity veza pripada ključevima, na istim mestima kao u\n    // entries. Iza njih su čuvari: links[capacity + c] je čuvar liste za\n    // broj c. Lista je krug kroz svog čuvara; prazna je kad on pokazuje\n    // sam na sebe.\n    links: Vec<Link>,\n    // Najmanji broj korišćenja među ključevima u kešu.\n    min: usize,\n    capacity: usize,\n}\n\nimpl LFUCache {\n    pub fn new(capacity: i32) -> Self {\n        let capacity = capacity as usize;\n        // Čuvari za 0 i 1. Lista za 0 je uvek prazna, a stoji tu da bi\n        // čuvar broja c bio baš na mestu capacity + c.\n        let alone = |at| Link { prev: at, next: at };\n        LFUCache {\n            map: HashMap::with_capacity(capacity),\n            entries: Vec::with_capacity(capacity),\n            links: (0..capacity + 2).map(alone).collect(),\n            min: 1,\n            capacity,\n        }\n    }\n\n    pub fn get(&mut self, key: i32) -> i32 {\n        let Some(&at) = self.map.get(&key) else {\n            return -1;\n        };\n        self.touch(at);\n        self.entries[at].value\n    }\n\n    pub fn put(&mut self, key: i32, value: i32) {\n        if self.capacity == 0 {\n            return;\n        }\n        if let Some(&at) = self.map.get(&key) {\n            // Upis u postojeći ključ je korišćenje; niko ne izlazi.\n            self.entries[at].value = value;\n            self.touch(at);\n            return;\n        }\n        let count = 1;\n        let entry = Entry { key, value, count };\n        let at = if self.entries.len() < self.capacity {\n            self.entries.push(entry);\n            self.entries.len() - 1\n        } else {\n            // Prvi iza čuvara najmanje liste: najređe korišćen, a među\n            // takvima najdavnije. Nov ključ preuzima njegovo mesto.\n            let worst = self.links[self.capacity + self.min].next;\n            self.unlink(worst);\n            self.map.remove(&self.entries[worst].key);\n            self.entries[worst] = entry;\n            worst\n        };\n        self.map.insert(key, at);\n        self.push_back(at, count);\n        // Nov ključ ima broj 1, a manjeg od toga nema.\n        self.min = 1;\n    }\n\n    // Jedno korišćenje: iz liste za c, na kraj liste za c + 1.\n    fn touch(&mut self, at: usize) {\n        let count = self.entries[at].count;\n        self.unlink(at);\n        let guard = self.capacity + count;\n        let is_empty = self.links[guard].next == guard;\n        if count == self.min && is_empty {\n            // Otišao je poslednji sa najmanjim brojem, i to u prvu\n            // sledeću listu, pa je ona sada najmanja.\n            self.min += 1;\n        }\n        self.entries[at].count = count + 1;\n        self.push_back(at, count + 1);\n    }\n\n    // Susedi se povežu jedan sa drugim.\n    fn unlink(&mut self, at: usize) {\n        let Link { prev, next } = self.links[at];\n        self.links[prev].next = next;\n        self.links[next].prev = prev;\n    }\n\n    // Na kraj liste, odmah pred čuvara: najskorije korišćen.\n    fn push_back(&mut self, at: usize, count: usize) {\n        let guard = self.capacity + count;\n        if guard == self.links.len() {\n            // Brojevi rastu za jedan, pa nedostaje najviše jedan čuvar.\n            let (prev, next) = (guard, guard);\n            self.links.push(Link { prev, next });\n        }\n        let last = self.links[guard].prev;\n        self.links[at] = Link {\n            prev: last,\n            next: guard,\n        };\n        self.links[last].next = at;\n        self.links[guard].prev = at;\n    }\n}\n",
  "ordered_set": "use std::collections::{BTreeSet, HashMap};\n\nstruct Entry {\n    value: i32,\n    count: u32,\n    time: u32,\n}\n\npub struct LFUCache {\n    entries: HashMap<i32, Entry>,\n    // Poređano po broju, pa po vremenu. Vremena se ne ponavljaju, pa\n    // ključ ne utiče na redosled: tu je da se zna koga izbaciti.\n    order: BTreeSet<(u32, u32, i32)>,\n    clock: u32,\n    capacity: usize,\n}\n\nimpl LFUCache {\n    pub fn new(capacity: i32) -> Self {\n        let capacity = capacity as usize;\n        LFUCache {\n            entries: HashMap::with_capacity(capacity),\n            order: BTreeSet::new(),\n            clock: 0,\n            capacity,\n        }\n    }\n\n    pub fn get(&mut self, key: i32) -> i32 {\n        self.touch(key, None).unwrap_or(-1)\n    }\n\n    pub fn put(&mut self, key: i32, value: i32) {\n        // Ako ključ postoji, ovo mu menja vrednost i broj, i to je sve.\n        if self.capacity == 0 || self.touch(key, Some(value)).is_some() {\n            return;\n        }\n        if self.entries.len() == self.capacity {\n            // Prva trojka: najmanji broj, a kod istog najstarije vreme.\n            if let Some((_, _, worst)) = self.order.pop_first() {\n                self.entries.remove(&worst);\n            }\n        }\n        self.clock += 1;\n        let (count, time) = (1, self.clock);\n        self.entries.insert(key, Entry { value, count, time });\n        self.order.insert((count, time, key));\n    }\n\n    // Jedno korišćenje: stara trojka izlazi, a nova ulazi u skup.\n    fn touch(&mut self, key: i32, new_value: Option<i32>) -> Option<i32> {\n        let entry = self.entries.get_mut(&key)?;\n        self.order.remove(&(entry.count, entry.time, key));\n        self.clock += 1;\n        entry.count += 1;\n        entry.time = self.clock;\n        self.order.insert((entry.count, entry.time, key));\n        if let Some(value) = new_value {\n            entry.value = value;\n        }\n        Some(entry.value)\n    }\n}\n",
  "scan_all": "use std::collections::HashMap;\n\nstruct Entry {\n    value: i32,\n    count: u32,\n    // Vreme poslednjeg korišćenja; manje znači davnije.\n    time: u32,\n}\n\npub struct LFUCache {\n    entries: HashMap<i32, Entry>,\n    // Raste pri svakom korišćenju, pa se vremena ne ponavljaju.\n    clock: u32,\n    capacity: usize,\n}\n\nimpl LFUCache {\n    pub fn new(capacity: i32) -> Self {\n        let capacity = capacity as usize;\n        LFUCache {\n            entries: HashMap::with_capacity(capacity),\n            clock: 0,\n            capacity,\n        }\n    }\n\n    pub fn get(&mut self, key: i32) -> i32 {\n        let Some(entry) = self.entries.get_mut(&key) else {\n            return -1;\n        };\n        self.clock += 1;\n        entry.count += 1;\n        entry.time = self.clock;\n        entry.value\n    }\n\n    pub fn put(&mut self, key: i32, value: i32) {\n        if self.capacity == 0 {\n            return;\n        }\n        self.clock += 1;\n        if let Some(entry) = self.entries.get_mut(&key) {\n            // Upis u postojeći ključ je takođe korišćenje.\n            entry.value = value;\n            entry.count += 1;\n            entry.time = self.clock;\n            return;\n        }\n        if self.entries.len() == self.capacity {\n            // Najređi izlazi, a među jednakima najdavnije korišćen.\n            let all = self.entries.iter();\n            let worst = all.min_by_key(|(_, e)| (e.count, e.time));\n            if let Some((&worst, _)) = worst {\n                self.entries.remove(&worst);\n            }\n        }\n        let time = self.clock;\n        let entry = Entry {\n            value,\n            count: 1,\n            time,\n        };\n        self.entries.insert(key, entry);\n    }\n}\n"
 },
 "bench": {
  "mixed": [
   {
    "n": 1,
    "scan_all": 40.2,
    "ordered_set": 67.3,
    "count_lists": 41.9,
    "hash_lists": 78.1
   },
   {
    "n": 3,
    "scan_all": 44.9,
    "ordered_set": 75.7,
    "count_lists": 45.7,
    "hash_lists": 81.8
   },
   {
    "n": 10,
    "scan_all": 64.1,
    "ordered_set": 86.9,
    "count_lists": 44.4,
    "hash_lists": 90.6
   },
   {
    "n": 30,
    "scan_all": 115.2,
    "ordered_set": 109.7,
    "count_lists": 45.4,
    "hash_lists": 82.4
   },
   {
    "n": 100,
    "scan_all": 296.8,
    "ordered_set": 127.7,
    "count_lists": 46.3,
    "hash_lists": 82
   },
   {
    "n": 1000,
    "scan_all": 2609.2,
    "ordered_set": 161.8,
    "count_lists": 48.7,
    "hash_lists": 72
   },
   {
    "n": 10000,
    "scan_all": 22379.3,
    "ordered_set": 209,
    "count_lists": 59.4,
    "hash_lists": 78.3
   }
  ],
  "skewed": [
   {
    "n": 1,
    "scan_all": 36.4,
    "ordered_set": 67.7,
    "count_lists": 40,
    "hash_lists": 79
   },
   {
    "n": 3,
    "scan_all": 33.8,
    "ordered_set": 73.6,
    "count_lists": 42.9,
    "hash_lists": 78.7
   },
   {
    "n": 10,
    "scan_all": 40.4,
    "ordered_set": 91,
    "count_lists": 43.3,
    "hash_lists": 79.9
   },
   {
    "n": 30,
    "scan_all": 61.6,
    "ordered_set": 111,
    "count_lists": 40.3,
    "hash_lists": 80.3
   },
   {
    "n": 100,
    "scan_all": 132.6,
    "ordered_set": 138.5,
    "count_lists": 40.6,
    "hash_lists": 89.4
   },
   {
    "n": 1000,
    "scan_all": 1055.7,
    "ordered_set": 186.5,
    "count_lists": 45.5,
    "hash_lists": 80.9
   },
   {
    "n": 10000,
    "scan_all": 8902.9,
    "ordered_set": 250.4,
    "count_lists": 57.9,
    "hash_lists": 77.5
   }
  ],
  "scan": [
   {
    "n": 1,
    "scan_all": 43.6,
    "ordered_set": 59.6,
    "count_lists": 39,
    "hash_lists": 69.6
   },
   {
    "n": 3,
    "scan_all": 53.8,
    "ordered_set": 59.6,
    "count_lists": 39.8,
    "hash_lists": 66.7
   },
   {
    "n": 10,
    "scan_all": 94.9,
    "ordered_set": 69.5,
    "count_lists": 41.8,
    "hash_lists": 65.9
   },
   {
    "n": 30,
    "scan_all": 198,
    "ordered_set": 75.3,
    "count_lists": 40.1,
    "hash_lists": 66.5
   },
   {
    "n": 100,
    "scan_all": 561.6,
    "ordered_set": 92.1,
    "count_lists": 43.8,
    "hash_lists": 68.3
   },
   {
    "n": 1000,
    "scan_all": 5170.8,
    "ordered_set": 103.7,
    "count_lists": 41.5,
    "hash_lists": 66.4
   },
   {
    "n": 10000,
    "scan_all": 46713.7,
    "ordered_set": 122.5,
    "count_lists": 45,
    "hash_lists": 66.8
   }
  ],
  "hits": [
   {
    "n": 1,
    "scan_all": 21.5,
    "ordered_set": 64,
    "count_lists": 35.9,
    "hash_lists": 94.7
   },
   {
    "n": 3,
    "scan_all": 21.7,
    "ordered_set": 73.1,
    "count_lists": 39.8,
    "hash_lists": 77.9
   },
   {
    "n": 10,
    "scan_all": 21.5,
    "ordered_set": 89.7,
    "count_lists": 35.8,
    "hash_lists": 87.1
   },
   {
    "n": 30,
    "scan_all": 22.2,
    "ordered_set": 126.9,
    "count_lists": 36.6,
    "hash_lists": 82.8
   },
   {
    "n": 100,
    "scan_all": 23.8,
    "ordered_set": 159.3,
    "count_lists": 39.8,
    "hash_lists": 82.3
   },
   {
    "n": 1000,
    "scan_all": 23.3,
    "ordered_set": 227.1,
    "count_lists": 38.9,
    "hash_lists": 59.1
   },
   {
    "n": 10000,
    "scan_all": 27.6,
    "ordered_set": 284.3,
    "count_lists": 53.9,
    "hash_lists": 71.7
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
     "LFU cache",
     "lfu-kes.html"
    ],
    [
     "Linked list",
     "povezana-lista.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Dummy head node",
     "cuvar-na-pocetku-liste.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "BTreeSet",
     "btreeset.html"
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
     "LFU cache",
     "lfu-kes.html"
    ],
    [
     "Vec",
     "vec.html"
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
     "max_by_key",
     "max-by-key.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
