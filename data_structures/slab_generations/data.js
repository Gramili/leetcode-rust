// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "append": "pub type Key = usize;\n\npub struct Store<T> {\n    slots: Vec<Option<T>>,\n}\n\nimpl<T> Default for Store<T> {\n    fn default() -> Self {\n        Self { slots: Vec::new() }\n    }\n}\n\nimpl<T> Store<T> {\n    pub fn insert(&mut self, value: T) -> Key {\n        // Uvek na kraj, pa isti broj nikad ne dobiju dva zapisa.\n        self.slots.push(Some(value));\n        self.slots.len() - 1\n    }\n\n    pub fn get(&self, key: Key) -> Option<&T> {\n        self.slots.get(key)?.as_ref()\n    }\n\n    pub fn remove(&mut self, key: Key) -> Option<T> {\n        // Vrednost odlazi, a prazno mesto ostaje u nizu.\n        self.slots.get_mut(key)?.take()\n    }\n\n    pub fn iter(&self) -> impl Iterator<Item = &T> {\n        // Prolazi se i kroz sva prazna mesta.\n        self.slots.iter().flatten()\n    }\n}\n",
  "map": "use std::collections::HashMap;\n\npub type Key = u64;\n\npub struct Store<T> {\n    items: HashMap<Key, T>,\n    /// Sledeći broj. Samo raste, pa se nijedan ne ponavlja.\n    next: Key,\n}\n\nimpl<T> Default for Store<T> {\n    fn default() -> Self {\n        Self {\n            items: HashMap::new(),\n            next: 0,\n        }\n    }\n}\n\nimpl<T> Store<T> {\n    pub fn insert(&mut self, value: T) -> Key {\n        let key = self.next;\n        self.next += 1;\n        self.items.insert(key, value);\n        key\n    }\n\n    pub fn get(&self, key: Key) -> Option<&T> {\n        self.items.get(&key)\n    }\n\n    pub fn remove(&mut self, key: Key) -> Option<T> {\n        self.items.remove(&key)\n    }\n\n    pub fn iter(&self) -> impl Iterator<Item = &T> {\n        // Redosled nije zadat, i nije redosled upisa.\n        self.items.values()\n    }\n}\n",
  "reused": "pub type Key = usize;\n\npub struct Store<T> {\n    slots: Vec<Option<T>>,\n    /// Prazna mesta; poslednje ispražnjeno se prvo popunjava.\n    free: Vec<usize>,\n}\n\nimpl<T> Default for Store<T> {\n    fn default() -> Self {\n        Self {\n            slots: Vec::new(),\n            free: Vec::new(),\n        }\n    }\n}\n\nimpl<T> Store<T> {\n    pub fn insert(&mut self, value: T) -> Key {\n        if let Some(at) = self.free.pop() {\n            // Mesto je opet zauzeto, a njegov broj je isti kao pre.\n            self.slots[at] = Some(value);\n            return at;\n        }\n        self.slots.push(Some(value));\n        self.slots.len() - 1\n    }\n\n    pub fn get(&self, key: Key) -> Option<&T> {\n        // Odgovara na pitanje „ko je ovde sada“, a ne „ko je bio“.\n        self.slots.get(key)?.as_ref()\n    }\n\n    pub fn remove(&mut self, key: Key) -> Option<T> {\n        let value = self.slots.get_mut(key)?.take()?;\n        self.free.push(key);\n        Some(value)\n    }\n\n    pub fn iter(&self) -> impl Iterator<Item = &T> {\n        self.slots.iter().flatten()\n    }\n}\n",
  "slab": "/// 8 bajtova. Polja su privatna, pa ključ može da izda samo `insert`.\n#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug)]\npub struct Key {\n    index: u32,\n    generation: u32,\n}\n\nenum State<T> {\n    Full(T),\n    /// Prazno mesto umesto vrednosti čuva broj sledećeg praznog.\n    Free(u32),\n}\n\nstruct Slot<T> {\n    /// Koliko puta je mesto do sada ispražnjeno.\n    generation: u32,\n    state: State<T>,\n}\n\npub struct Slab<T> {\n    slots: Vec<Slot<T>>,\n    /// Prvo prazno mesto, ili `END` kad ih nema.\n    head: u32,\n}\n\nconst END: u32 = u32::MAX;\n\nimpl<T> Default for Slab<T> {\n    fn default() -> Self {\n        Self {\n            slots: Vec::new(),\n            head: END,\n        }\n    }\n}\n\nimpl<T> Slab<T> {\n    pub fn insert(&mut self, value: T) -> Key {\n        let index = self.head;\n        if let Some(slot) = self.slots.get_mut(index as usize) {\n            // Početak lanca se pomera na sledeće prazno mesto.\n            if let State::Free(next) = slot.state {\n                self.head = next;\n            }\n            slot.state = State::Full(value);\n            let generation = slot.generation;\n            return Key { index, generation };\n        }\n        // Praznih nema, pa se dodaje novo mesto, sa generacijom 0.\n        let index = self.slots.len() as u32;\n        assert!(index < END, \"sva mesta su potrošena\");\n        let state = State::Full(value);\n        self.slots.push(Slot {\n            generation: 0,\n            state,\n        });\n        Key {\n            index,\n            generation: 0,\n        }\n    }\n\n    pub fn get(&self, key: Key) -> Option<&T> {\n        let slot = self.slots.get(key.index as usize)?;\n        match &slot.state {\n            // Vrednost se daje samo onome čiji je to stanar.\n            State::Full(v) if slot.generation == key.generation => Some(v),\n            _ => None,\n        }\n    }\n\n    pub fn remove(&mut self, key: Key) -> Option<T> {\n        // Ista provera kao pri čitanju: star ključ ne briše ništa.\n        self.get(key)?;\n        let slot = &mut self.slots[key.index as usize];\n        let empty = State::Free(self.head);\n        let old = std::mem::replace(&mut slot.state, empty);\n        // Od ovog reda nijedan ranije izdat ključ više ne važi.\n        if let Some(next) = slot.generation.checked_add(1) {\n            slot.generation = next;\n            self.head = key.index;\n        }\n        // Ako su generacije potrošene, mesto se više ne nudi nikome.\n        match old {\n            State::Full(value) => Some(value),\n            State::Free(_) => None,\n        }\n    }\n\n    pub fn iter(&self) -> impl Iterator<Item = &T> {\n        self.slots.iter().filter_map(|slot| match &slot.state {\n            State::Full(value) => Some(value),\n            State::Free(_) => None,\n        })\n    }\n}\n"
 },
 "bench": {
  "citanje": [
   {
    "n": 100,
    "append": 1638.62,
    "reused": 1637.23,
    "map": 19859.74,
    "quick": 4904.44,
    "slab": 2039.83
   },
   {
    "n": 1000,
    "append": 1783.51,
    "reused": 1735.79,
    "map": 19765.62,
    "quick": 5102.5,
    "slab": 2196.7
   },
   {
    "n": 10000,
    "append": 2769.42,
    "reused": 2593.75,
    "map": 27856.58,
    "quick": 7278.96,
    "slab": 3503.95
   },
   {
    "n": 100000,
    "append": 2739.16,
    "reused": 2869.64,
    "map": 38387.91,
    "quick": 9289.25,
    "slab": 3699.45
   },
   {
    "n": 1000000,
    "append": 3155.51,
    "reused": 2873.5,
    "map": 45587.76,
    "quick": 11872.44,
    "slab": 5173.02
   }
  ],
  "smena": [
   {
    "n": 100,
    "append": 27960.93,
    "reused": 8109.51,
    "map": 57044.72,
    "quick": 28032.68,
    "slab": 14095.11
   },
   {
    "n": 1000,
    "append": 28423.6,
    "reused": 8321.69,
    "map": 54273.03,
    "quick": 33254.28,
    "slab": 14345.13
   },
   {
    "n": 10000,
    "append": 47959.79,
    "reused": 11868,
    "map": 73189,
    "quick": 40953.64,
    "slab": 16567.67
   },
   {
    "n": 100000,
    "append": 46793.55,
    "reused": 16950,
    "map": 162306.48,
    "quick": 97996.72,
    "slab": 21734.45
   },
   {
    "n": 1000000,
    "append": 267304.45,
    "reused": 47265.23,
    "map": 245078.55,
    "quick": 149190.06,
    "slab": 68359.82
   }
  ],
  "obilazak": [
   {
    "n": 100,
    "append": 4953.27,
    "reused": 5235.71,
    "map": 1448.95,
    "quick": 1420.76,
    "slab": 4975.35
   },
   {
    "n": 1000,
    "append": 7383.79,
    "reused": 7184.98,
    "map": 2028.79,
    "quick": 1911.06,
    "slab": 8897.44
   },
   {
    "n": 10000,
    "append": 13268.87,
    "reused": 13348.31,
    "map": 4641.71,
    "quick": 4731.32,
    "slab": 13017.78
   },
   {
    "n": 100000,
    "append": 22207.22,
    "reused": 22490.59,
    "map": 8348.29,
    "quick": 8415.46,
    "slab": 25942.15
   },
   {
    "n": 1000000,
    "append": 22161.23,
    "reused": 22458.88,
    "map": 10968.46,
    "quick": 10968.94,
    "slab": 26632.81
   }
  ],
  "memorija": [
   {
    "n": 100,
    "append": 819.2,
    "reused": 51.52,
    "map": 105.12,
    "quick": 105.12,
    "slab": 61.44
   },
   {
    "n": 1000,
    "append": 655.36,
    "reused": 40.99,
    "map": 83.98,
    "quick": 83.98,
    "slab": 49.15
   },
   {
    "n": 10000,
    "append": 524.29,
    "reused": 65.54,
    "map": 134.35,
    "quick": 134.35,
    "slab": 78.64
   },
   {
    "n": 100000,
    "append": 838.86,
    "reused": 52.43,
    "map": 107.48,
    "quick": 107.48,
    "slab": 62.91
   },
   {
    "n": 1000000,
    "append": 671.09,
    "reused": 41.94,
    "map": 85.98,
    "quick": 85.98,
    "slab": 50.33
   }
  ]
 },
 "concepts": []
};
