// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "linked": "use std::collections::HashMap;\n\n/// Čvor liste. Veze su mesta u nizu, a ne pokazivači.\nstruct Node {\n    key: u64,\n    value: u64,\n    older: u32,\n    newer: u32,\n}\n\n/// Mapa kaže gde je čvor, a lista kojim su redom korišćeni.\npub struct Cache {\n    map: HashMap<u64, u32>,\n    /// Mesto 0 je čuvar: `older` mu je najnoviji, `newer` najstariji.\n    nodes: Vec<Node>,\n    capacity: usize,\n}\n\nimpl Cache {\n    pub fn new(capacity: usize) -> Cache {\n        assert!(capacity > 0 && capacity < u32::MAX as usize);\n        let mut nodes = Vec::with_capacity(capacity + 1);\n        nodes.push(Node {\n            key: 0,\n            value: 0,\n            older: 0,\n            newer: 0,\n        });\n        Cache {\n            map: HashMap::with_capacity(capacity),\n            nodes,\n            capacity,\n        }\n    }\n\n    pub fn len(&self) -> usize {\n        self.map.len()\n    }\n\n    pub fn is_empty(&self) -> bool {\n        self.map.is_empty()\n    }\n\n    /// Susedi se povežu preko čvora koji izlazi.\n    fn unlink(&mut self, at: u32) {\n        let Node { older, newer, .. } = self.nodes[at as usize];\n        self.nodes[older as usize].newer = newer;\n        self.nodes[newer as usize].older = older;\n    }\n\n    /// Čvor dolazi između čuvara i dosadašnjeg najnovijeg.\n    fn link_newest(&mut self, at: u32) {\n        let newest = self.nodes[0].older;\n        self.nodes[at as usize].older = newest;\n        self.nodes[at as usize].newer = 0;\n        self.nodes[newest as usize].newer = at;\n        self.nodes[0].older = at;\n    }\n\n    pub fn get(&mut self, key: u64) -> Option<u64> {\n        let at = *self.map.get(&key)?;\n        self.unlink(at);\n        self.link_newest(at);\n        Some(self.nodes[at as usize].value)\n    }\n\n    /// Vraća par koji je izbačen, ako je keš bio pun.\n    pub fn put(&mut self, key: u64, value: u64) -> Option<(u64, u64)> {\n        if let Some(&at) = self.map.get(&key) {\n            self.nodes[at as usize].value = value;\n            self.unlink(at);\n            self.link_newest(at);\n            return None;\n        }\n        let (at, oldest) = if self.map.len() == self.capacity {\n            // Najstariji je odmah iza čuvara. Njegovo mesto dobija novi.\n            let at = self.nodes[0].newer;\n            self.unlink(at);\n            let node = &mut self.nodes[at as usize];\n            let oldest = (node.key, node.value);\n            (node.key, node.value) = (key, value);\n            self.map.remove(&oldest.0);\n            (at, Some(oldest))\n        } else {\n            self.nodes.push(Node {\n                key,\n                value,\n                older: 0,\n                newer: 0,\n            });\n            (self.nodes.len() as u32 - 1, None)\n        };\n        self.map.insert(key, at);\n        self.link_newest(at);\n        oldest\n    }\n\n    /// Ključevi od najstarijeg ka poslednjem korišćenom.\n    pub fn keys(&self) -> Vec<u64> {\n        let mut keys = Vec::with_capacity(self.len());\n        let mut at = self.nodes[0].newer;\n        while at != 0 {\n            let node = &self.nodes[at as usize];\n            // Veza nazad mora da vodi tamo odakle se došlo.\n            debug_assert_eq!(self.nodes[node.older as usize].newer, at);\n            debug_assert_eq!(self.map[&node.key], at);\n            keys.push(node.key);\n            at = node.newer;\n        }\n        keys\n    }\n}\n",
  "recency_vec": "/// Parovi poređani po upotrebi: na kraju je poslednji korišćen.\npub struct Cache {\n    entries: Vec<(u64, u64)>,\n    capacity: usize,\n}\n\nimpl Cache {\n    pub fn new(capacity: usize) -> Cache {\n        assert!(capacity > 0);\n        Cache {\n            entries: Vec::with_capacity(capacity),\n            capacity,\n        }\n    }\n\n    pub fn len(&self) -> usize {\n        self.entries.len()\n    }\n\n    pub fn is_empty(&self) -> bool {\n        self.entries.is_empty()\n    }\n\n    /// Nađe par i preseli ga na kraj; svi iza njega se pomere levo.\n    fn touch(&mut self, key: u64) -> bool {\n        // Od kraja: skoro korišćen ključ se nađe brže.\n        let Some(at) = self.entries.iter().rposition(|e| e.0 == key) else {\n            return false;\n        };\n        self.entries[at..].rotate_left(1);\n        true\n    }\n\n    pub fn get(&mut self, key: u64) -> Option<u64> {\n        if !self.touch(key) {\n            return None;\n        }\n        self.entries.last().map(|e| e.1)\n    }\n\n    /// Vraća par koji je izbačen, ako je keš bio pun.\n    pub fn put(&mut self, key: u64, value: u64) -> Option<(u64, u64)> {\n        if self.touch(key) {\n            self.entries.last_mut()?.1 = value;\n            return None;\n        }\n        let full = self.entries.len() == self.capacity;\n        // Najstariji je prvi, pa se pomera ceo niz.\n        let oldest = full.then(|| self.entries.remove(0));\n        self.entries.push((key, value));\n        oldest\n    }\n\n    /// Ključevi od najstarijeg ka poslednjem korišćenom.\n    pub fn keys(&self) -> Vec<u64> {\n        self.entries.iter().map(|e| e.0).collect()\n    }\n}\n",
  "stamps": "use std::collections::HashMap;\n\nstruct Entry {\n    value: u64,\n    used: u64,\n}\n\n/// Uz svaku vrednost stoji kada je poslednji put korišćena.\npub struct Cache {\n    entries: HashMap<u64, Entry>,\n    capacity: usize,\n    clock: u64,\n}\n\nimpl Cache {\n    pub fn new(capacity: usize) -> Cache {\n        assert!(capacity > 0);\n        Cache {\n            entries: HashMap::with_capacity(capacity),\n            capacity,\n            clock: 0,\n        }\n    }\n\n    pub fn len(&self) -> usize {\n        self.entries.len()\n    }\n\n    pub fn is_empty(&self) -> bool {\n        self.entries.is_empty()\n    }\n\n    pub fn get(&mut self, key: u64) -> Option<u64> {\n        // Sat ne meri vreme, nego broji naredbe.\n        self.clock += 1;\n        let entry = self.entries.get_mut(&key)?;\n        entry.used = self.clock;\n        Some(entry.value)\n    }\n\n    /// Vraća par koji je izbačen, ako je keš bio pun.\n    pub fn put(&mut self, key: u64, value: u64) -> Option<(u64, u64)> {\n        self.clock += 1;\n        let used = self.clock;\n        if let Some(entry) = self.entries.get_mut(&key) {\n            *entry = Entry { value, used };\n            return None;\n        }\n        let full = self.entries.len() == self.capacity;\n        let oldest = if full { self.evict() } else { None };\n        self.entries.insert(key, Entry { value, used });\n        oldest\n    }\n\n    /// Najmanji broj ima najstariji, a nađe se tek pregledom svih.\n    fn evict(&mut self) -> Option<(u64, u64)> {\n        let (&key, _) = self.entries.iter().min_by_key(|(_, e)| e.used)?;\n        let entry = self.entries.remove(&key)?;\n        Some((key, entry.value))\n    }\n\n    /// Ključevi od najstarijeg ka poslednjem korišćenom.\n    pub fn keys(&self) -> Vec<u64> {\n        let mut keys: Vec<u64> = self.entries.keys().copied().collect();\n        keys.sort_by_key(|k| self.entries[k].used);\n        keys\n    }\n}\n"
 },
 "bench": {
  "tok": [
   {
    "n": 8,
    "recency_vec": 32315.3,
    "stamps": 98059.5,
    "linked": 77093.9
   },
   {
    "n": 32,
    "recency_vec": 77127.2,
    "stamps": 148166.5,
    "linked": 80649.6
   },
   {
    "n": 100,
    "recency_vec": 170013.8,
    "stamps": 280106.6,
    "linked": 87676.5
   },
   {
    "n": 1000,
    "recency_vec": 1376338.6,
    "stamps": 2045097.4,
    "linked": 82976.1
   },
   {
    "n": 10000,
    "recency_vec": 15391568.8,
    "stamps": 19697598.8,
    "linked": 101640.7
   },
   {
    "n": 100000,
    "recency_vec": 194103200,
    "stamps": 158564100,
    "linked": 141047.9
   }
  ],
  "pogodak": [
   {
    "n": 8,
    "recency_vec": 31400,
    "stamps": 27397,
    "linked": 30938.9
   },
   {
    "n": 32,
    "recency_vec": 48203.4,
    "stamps": 27736.4,
    "linked": 31719.5
   },
   {
    "n": 100,
    "recency_vec": 88875.2,
    "stamps": 28135.7,
    "linked": 32492.1
   },
   {
    "n": 1000,
    "recency_vec": 589636.8,
    "stamps": 27866.8,
    "linked": 34446.7
   },
   {
    "n": 10000,
    "recency_vec": 6429013.1,
    "stamps": 30812.4,
    "linked": 49728.1
   },
   {
    "n": 100000,
    "recency_vec": 85411025,
    "stamps": 42398.2,
    "linked": 76300.6
   }
  ],
  "promasaj": [
   {
    "n": 8,
    "recency_vec": 14956.4,
    "stamps": 28336.3,
    "linked": 26587.9
   },
   {
    "n": 32,
    "recency_vec": 37422.7,
    "stamps": 28593.4,
    "linked": 27259
   },
   {
    "n": 100,
    "recency_vec": 96366.4,
    "stamps": 30877.8,
    "linked": 29283.5
   },
   {
    "n": 1000,
    "recency_vec": 814012.8,
    "stamps": 27305.9,
    "linked": 27579.3
   },
   {
    "n": 10000,
    "recency_vec": 8759764.4,
    "stamps": 28591.8,
    "linked": 27927.5
   },
   {
    "n": 100000,
    "recency_vec": 94072310,
    "stamps": 32042,
    "linked": 32436.1
   }
  ],
  "izbacivanje": [
   {
    "n": 8,
    "recency_vec": 19204.3,
    "stamps": 97711.4,
    "linked": 74058.7
   },
   {
    "n": 32,
    "recency_vec": 54099.5,
    "stamps": 185501.4,
    "linked": 73982.9
   },
   {
    "n": 100,
    "recency_vec": 128059.7,
    "stamps": 387814.1,
    "linked": 86259.6
   },
   {
    "n": 1000,
    "recency_vec": 1130683.9,
    "stamps": 3211197.8,
    "linked": 91040.8
   },
   {
    "n": 10000,
    "recency_vec": 13284910,
    "stamps": 29965337.5,
    "linked": 103891.3
   },
   {
    "n": 100000,
    "recency_vec": 170278700,
    "stamps": 294235340,
    "linked": 120735
   }
  ],
  "memorija": [
   {
    "n": 8,
    "recency_vec": 16,
    "stamps": 52,
    "linked": 63
   },
   {
    "n": 32,
    "recency_vec": 16,
    "stamps": 50.5,
    "linked": 59.2
   },
   {
    "n": 100,
    "recency_vec": 16,
    "stamps": 32.2,
    "linked": 46.2
   },
   {
    "n": 1000,
    "recency_vec": 16,
    "stamps": 51.2,
    "linked": 58.9
   },
   {
    "n": 10000,
    "recency_vec": 16,
    "stamps": 41,
    "linked": 51.9
   },
   {
    "n": 100000,
    "recency_vec": 16,
    "stamps": 32.8,
    "linked": 46.3
   }
  ]
 },
 "concepts": []
};
