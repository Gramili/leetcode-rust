// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "backshift": "/// Množenje izmeša bitove ključa, a mesto se bira po najvišima.\nfn home(key: u64, bits: u32) -> usize {\n    (key.wrapping_mul(0x9E37_79B9_7F4A_7C15) >> (64 - bits)) as usize\n}\n\n/// Svi parovi su u samoj tabeli, a `None` je prazno mesto.\npub struct Map {\n    slots: Vec<Option<(u64, u64)>>,\n    bits: u32,\n    len: usize,\n}\n\nimpl Map {\n    pub fn new() -> Map {\n        Map {\n            slots: vec![None; 8],\n            bits: 3,\n            len: 0,\n        }\n    }\n\n    pub fn len(&self) -> usize {\n        self.len\n    }\n\n    pub fn is_empty(&self) -> bool {\n        self.len == 0\n    }\n\n    /// Mesto na kome je ključ, ili prvo prazno na koje sme da dođe.\n    fn find(&self, key: u64) -> usize {\n        let mask = self.slots.len() - 1;\n        let mut at = home(key, self.bits);\n        while let Some((k, _)) = self.slots[at] {\n            if k == key {\n                break;\n            }\n            // Posle poslednjeg mesta dolazi nulto.\n            at = (at + 1) & mask;\n        }\n        at\n    }\n\n    pub fn get(&self, key: u64) -> Option<u64> {\n        Some(self.slots[self.find(key)]?.1)\n    }\n\n    /// Vraća staru vrednost, ako je ključ već postojao.\n    pub fn insert(&mut self, key: u64, value: u64) -> Option<u64> {\n        let mut at = self.find(key);\n        if let Some(pair) = &mut self.slots[at] {\n            return Some(std::mem::replace(&mut pair.1, value));\n        }\n        // Najviše tri četvrtine, da prazno mesto uvek bude blizu.\n        if (self.len + 1) * 4 > self.slots.len() * 3 {\n            self.grow();\n            at = self.find(key);\n        }\n        self.slots[at] = Some((key, value));\n        self.len += 1;\n        None\n    }\n\n    pub fn remove(&mut self, key: u64) -> Option<u64> {\n        let mask = self.slots.len() - 1;\n        let mut hole = self.find(key);\n        let (_, value) = self.slots[hole].take()?;\n        self.len -= 1;\n        let mut at = (hole + 1) & mask;\n        // Ko je zbog obrisanog stajao dalje, vraća se bliže početku.\n        while let Some((k, _)) = self.slots[at] {\n            let start = home(k, self.bits);\n            // Rastojanja se mere unazad od `at`, ukrug.\n            let back = at.wrapping_sub(hole) & mask;\n            if at.wrapping_sub(start) & mask >= back {\n                self.slots[hole] = self.slots[at].take();\n                hole = at;\n            }\n            at = (at + 1) & mask;\n        }\n        Some(value)\n    }\n\n    /// Dvaput veća tabela. Svaki ključ se ponovo raspoređuje.\n    fn grow(&mut self) {\n        self.bits += 1;\n        let bigger = vec![None; 1 << self.bits];\n        let old = std::mem::replace(&mut self.slots, bigger);\n        for (key, value) in old.into_iter().flatten() {\n            let at = self.find(key);\n            self.slots[at] = Some((key, value));\n        }\n    }\n}\n\nimpl Default for Map {\n    fn default() -> Map {\n        Map::new()\n    }\n}\n",
  "chaining": "/// Množenje izmeša bitove ključa, a mesto se bira po najvišima.\nfn home(key: u64, bits: u32) -> usize {\n    (key.wrapping_mul(0x9E37_79B9_7F4A_7C15) >> (64 - bits)) as usize\n}\n\n/// Svako mesto u tabeli ima svoj spisak parova.\npub struct Map {\n    buckets: Vec<Vec<(u64, u64)>>,\n    bits: u32,\n    len: usize,\n}\n\nimpl Map {\n    pub fn new() -> Map {\n        Map {\n            buckets: vec![Vec::new(); 8],\n            bits: 3,\n            len: 0,\n        }\n    }\n\n    pub fn len(&self) -> usize {\n        self.len\n    }\n\n    pub fn is_empty(&self) -> bool {\n        self.len == 0\n    }\n\n    pub fn get(&self, key: u64) -> Option<u64> {\n        let bucket = &self.buckets[home(key, self.bits)];\n        // Traži se samo u jednom spisku, a ne u celoj tabeli.\n        let pair = bucket.iter().find(|pair| pair.0 == key)?;\n        Some(pair.1)\n    }\n\n    /// Vraća staru vrednost, ako je ključ već postojao.\n    pub fn insert(&mut self, key: u64, value: u64) -> Option<u64> {\n        let bucket = &mut self.buckets[home(key, self.bits)];\n        if let Some(pair) = bucket.iter_mut().find(|p| p.0 == key) {\n            return Some(std::mem::replace(&mut pair.1, value));\n        }\n        bucket.push((key, value));\n        self.len += 1;\n        // U proseku najviše jedan par po mestu.\n        if self.len > self.buckets.len() {\n            self.grow();\n        }\n        None\n    }\n\n    pub fn remove(&mut self, key: u64) -> Option<u64> {\n        let bucket = &mut self.buckets[home(key, self.bits)];\n        let at = bucket.iter().position(|pair| pair.0 == key)?;\n        self.len -= 1;\n        // Red u spisku nije važan, pa rupu popuni poslednji par.\n        Some(bucket.swap_remove(at).1)\n    }\n\n    /// Dvaput veća tabela. Svaki ključ se ponovo raspoređuje.\n    fn grow(&mut self) {\n        self.bits += 1;\n        let bigger = vec![Vec::new(); 1 << self.bits];\n        let old = std::mem::replace(&mut self.buckets, bigger);\n        for (key, value) in old.into_iter().flatten() {\n            self.buckets[home(key, self.bits)].push((key, value));\n        }\n    }\n}\n\nimpl Default for Map {\n    fn default() -> Map {\n        Map::new()\n    }\n}\n",
  "tombstones": "/// Množenje izmeša bitove ključa, a mesto se bira po najvišima.\nfn home(key: u64, bits: u32) -> usize {\n    (key.wrapping_mul(0x9E37_79B9_7F4A_7C15) >> (64 - bits)) as usize\n}\n\n#[derive(Clone)]\nenum Slot {\n    Empty,\n    /// Trag: ovde je nešto bilo, pa potraga mora dalje.\n    Deleted,\n    Full(u64, u64),\n}\n\n/// Svi parovi su u samoj tabeli, jedan do drugog.\npub struct Map {\n    slots: Vec<Slot>,\n    bits: u32,\n    len: usize,\n    /// Puna mesta i tragovi zajedno; tragovi takođe usporavaju.\n    used: usize,\n}\n\nimpl Map {\n    pub fn new() -> Map {\n        Map {\n            slots: vec![Slot::Empty; 8],\n            bits: 3,\n            len: 0,\n            used: 0,\n        }\n    }\n\n    pub fn len(&self) -> usize {\n        self.len\n    }\n\n    pub fn is_empty(&self) -> bool {\n        self.len == 0\n    }\n\n    /// Mesto na kome je ključ. Potraga staje na prvom praznom.\n    fn find(&self, key: u64) -> Option<usize> {\n        let mask = self.slots.len() - 1;\n        let mut at = home(key, self.bits);\n        loop {\n            match self.slots[at] {\n                Slot::Empty => return None,\n                Slot::Full(k, _) if k == key => return Some(at),\n                // Tuđ ključ ili trag: pogledaj sledeće mesto.\n                _ => at = (at + 1) & mask,\n            }\n        }\n    }\n\n    pub fn get(&self, key: u64) -> Option<u64> {\n        match self.slots[self.find(key)?] {\n            Slot::Full(_, value) => Some(value),\n            _ => None,\n        }\n    }\n\n    /// Vraća staru vrednost, ako je ključ već postojao.\n    pub fn insert(&mut self, key: u64, value: u64) -> Option<u64> {\n        if let Some(at) = self.find(key) {\n            let new = Slot::Full(key, value);\n            let old = std::mem::replace(&mut self.slots[at], new);\n            return match old {\n                Slot::Full(_, value) => Some(value),\n                _ => None,\n            };\n        }\n        // Najviše tri četvrtine, da prazno mesto uvek bude blizu.\n        if (self.used + 1) * 4 > self.slots.len() * 3 {\n            self.rebuild();\n        }\n        self.place(key, value);\n        self.len += 1;\n        None\n    }\n\n    /// Ključ sigurno nije u tabeli, pa sme na prvi trag.\n    fn place(&mut self, key: u64, value: u64) {\n        let mask = self.slots.len() - 1;\n        let mut at = home(key, self.bits);\n        while let Slot::Full(..) = self.slots[at] {\n            at = (at + 1) & mask;\n        }\n        if let Slot::Empty = self.slots[at] {\n            self.used += 1;\n        }\n        self.slots[at] = Slot::Full(key, value);\n    }\n\n    pub fn remove(&mut self, key: u64) -> Option<u64> {\n        let at = self.find(key)?;\n        self.len -= 1;\n        // Prazno mesto bi prekinulo potragu za onima iza njega.\n        match std::mem::replace(&mut self.slots[at], Slot::Deleted) {\n            Slot::Full(_, value) => Some(value),\n            _ => None,\n        }\n    }\n\n    /// Nova tabela bez tragova; veća samo ako ključeva ima mnogo.\n    fn rebuild(&mut self) {\n        if self.len * 2 >= self.slots.len() {\n            self.bits += 1;\n        }\n        let fresh = vec![Slot::Empty; 1 << self.bits];\n        let old = std::mem::replace(&mut self.slots, fresh);\n        self.used = 0;\n        for slot in old {\n            if let Slot::Full(key, value) = slot {\n                self.place(key, value);\n            }\n        }\n    }\n}\n\nimpl Default for Map {\n    fn default() -> Map {\n        Map::new()\n    }\n}\n"
 },
 "bench": {
  "pogodak": [
   {
    "n": 100,
    "chaining": 13377.2,
    "tombstones": 13680.3,
    "backshift": 13036.6,
    "std": 28396,
    "std_fast": 9966.8
   },
   {
    "n": 1000,
    "chaining": 16230.5,
    "tombstones": 14263.8,
    "backshift": 13681.5,
    "std": 27811.6,
    "std_fast": 9827.4
   },
   {
    "n": 10000,
    "chaining": 17967.2,
    "tombstones": 19106.5,
    "backshift": 18493.4,
    "std": 28508,
    "std_fast": 10892.9
   },
   {
    "n": 100000,
    "chaining": 23128.1,
    "tombstones": 15159.2,
    "backshift": 14605.1,
    "std": 38465.1,
    "std_fast": 14657.8
   },
   {
    "n": 1000000,
    "chaining": 67957.1,
    "tombstones": 36014.2,
    "backshift": 36177.1,
    "std": 58629.7,
    "std_fast": 24465.6
   }
  ],
  "promasaj": [
   {
    "n": 100,
    "chaining": 16317.4,
    "tombstones": 16785,
    "backshift": 16266.8,
    "std": 29785.2,
    "std_fast": 10808.1
   },
   {
    "n": 1000,
    "chaining": 18761.7,
    "tombstones": 21151.9,
    "backshift": 20667.4,
    "std": 27674.8,
    "std_fast": 9534
   },
   {
    "n": 10000,
    "chaining": 19695.4,
    "tombstones": 29792.8,
    "backshift": 30331.9,
    "std": 28008.1,
    "std_fast": 10262.6
   },
   {
    "n": 100000,
    "chaining": 22361.1,
    "tombstones": 22738.6,
    "backshift": 22463.5,
    "std": 32065.1,
    "std_fast": 14797.4
   },
   {
    "n": 1000000,
    "chaining": 48654.4,
    "tombstones": 53771.3,
    "backshift": 54507.4,
    "std": 31666.6,
    "std_fast": 12060.6
   }
  ],
  "smena": [
   {
    "n": 100,
    "chaining": 24560,
    "tombstones": 52322.2,
    "backshift": 41360.4,
    "std": 61546,
    "std_fast": 34571.7
   },
   {
    "n": 1000,
    "chaining": 28544.5,
    "tombstones": 65208.4,
    "backshift": 51053.9,
    "std": 71073.1,
    "std_fast": 41727.6
   },
   {
    "n": 10000,
    "chaining": 38728.6,
    "tombstones": 58213.4,
    "backshift": 73938.1,
    "std": 72800.5,
    "std_fast": 43181.9
   },
   {
    "n": 100000,
    "chaining": 84920.7,
    "tombstones": 75462,
    "backshift": 54690.1,
    "std": 79858,
    "std_fast": 54426.9
   },
   {
    "n": 1000000,
    "chaining": 165891.1,
    "tombstones": 133280.1,
    "backshift": 149429,
    "std": 148077,
    "std_fast": 95282.3
   }
  ],
  "punjenje": [
   {
    "n": 100,
    "chaining": 87239.4,
    "tombstones": 20086.4,
    "backshift": 20233,
    "std": 49005.5,
    "std_fast": 21109.4
   },
   {
    "n": 1000,
    "chaining": 86732.6,
    "tombstones": 26605.5,
    "backshift": 21449.9,
    "std": 63901.1,
    "std_fast": 25433.7
   },
   {
    "n": 10000,
    "chaining": 135844.2,
    "tombstones": 61126,
    "backshift": 58739.8,
    "std": 72957,
    "std_fast": 41888.1
   },
   {
    "n": 100000,
    "chaining": 150663.3,
    "tombstones": 90520.3,
    "backshift": 80978.4,
    "std": 63087.3,
    "std_fast": 42413.9
   },
   {
    "n": 1000000,
    "chaining": 342384.3,
    "tombstones": 91108.9,
    "backshift": 85555.4,
    "std": 81442.6,
    "std_fast": 47863.9
   }
  ],
  "napad": [
   {
    "n": 100,
    "chaining": 47746.7,
    "tombstones": 57918.5,
    "backshift": 66231.9,
    "std": 23492.1,
    "std_fast": 106122.5
   },
   {
    "n": 1000,
    "chaining": 345455.2,
    "tombstones": 417338,
    "backshift": 490039.2,
    "std": 23283.4,
    "std_fast": 1027035.6
   },
   {
    "n": 10000,
    "chaining": 4126161,
    "tombstones": 5097326,
    "backshift": 6035109,
    "std": 28391.1,
    "std_fast": 10941289
   }
  ],
  "memorija": [
   {
    "n": 100,
    "chaining": 74.9,
    "tombstones": 61.4,
    "backshift": 61.4,
    "std": 21.9,
    "std_fast": 21.9
   },
   {
    "n": 1000,
    "chaining": 64.5,
    "tombstones": 49.2,
    "backshift": 49.2,
    "std": 34.8,
    "std_fast": 34.8
   },
   {
    "n": 10000,
    "chaining": 87.1,
    "tombstones": 39.3,
    "backshift": 39.3,
    "std": 27.9,
    "std_fast": 27.9
   },
   {
    "n": 100000,
    "chaining": 76.4,
    "tombstones": 62.9,
    "backshift": 62.9,
    "std": 22.3,
    "std_fast": 22.3
   },
   {
    "n": 1000000,
    "chaining": 66.6,
    "tombstones": 50.3,
    "backshift": 50.3,
    "std": 35.7,
    "std_fast": 35.7
   }
  ]
 },
 "concepts": []
};
