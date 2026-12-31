// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "counted": "struct Node {\n    key: i32,\n    /// Broj čvorova u podstablu, zajedno sa ovim.\n    size: u32,\n    /// Levo su manji, desno veći. Broj 0 znači da deteta nema.\n    kids: [u32; 2],\n}\n\npub struct Counted {\n    /// Čvor 0 stoji umesto deteta kog nema, pa mu je veličina uvek 0.\n    nodes: Vec<Node>,\n    root: u32,\n    /// Mesta obrisanih čvorova, za ponovnu upotrebu.\n    free: Vec<u32>,\n}\n\nimpl Counted {\n    pub fn new() -> Self {\n        let nobody = Node {\n            key: 0,\n            size: 0,\n            kids: [0; 2],\n        };\n        Self {\n            nodes: vec![nobody],\n            root: 0,\n            free: Vec::new(),\n        }\n    }\n\n    pub fn len(&self) -> usize {\n        self.size(self.root)\n    }\n\n    pub fn is_empty(&self) -> bool {\n        self.root == 0\n    }\n\n    fn size(&self, at: u32) -> usize {\n        self.nodes[at as usize].size as usize\n    }\n\n    pub fn contains(&self, key: i32) -> bool {\n        let mut at = self.root;\n        while at != 0 {\n            let node = &self.nodes[at as usize];\n            if node.key == key {\n                return true;\n            }\n            at = node.kids[usize::from(key > node.key)];\n        }\n        false\n    }\n\n    /// Vraća `false` ako ključ već postoji.\n    pub fn insert(&mut self, key: i32) -> bool {\n        // Prvo provera: na putu se veličine menjaju samo ako ima zašto.\n        if self.contains(key) {\n            return false;\n        }\n        let (mut up, mut side, mut at) = (0, 0, self.root);\n        while at != 0 {\n            let node = &mut self.nodes[at as usize];\n            // Svako podstablo na putu dobija jednog člana više.\n            node.size += 1;\n            side = usize::from(key > node.key);\n            (up, at) = (at, node.kids[side]);\n        }\n        let leaf = Node {\n            key,\n            size: 1,\n            kids: [0; 2],\n        };\n        let new = match self.free.pop() {\n            Some(old) => {\n                self.nodes[old as usize] = leaf;\n                old\n            }\n            None => {\n                self.nodes.push(leaf);\n                (self.nodes.len() - 1) as u32\n            }\n        };\n        self.hang(up, side, new);\n        true\n    }\n\n    /// Vraća `false` ako ključa nema.\n    pub fn remove(&mut self, key: i32) -> bool {\n        if !self.contains(key) {\n            return false;\n        }\n        let (mut up, mut side, mut at) = (0, 0, self.root);\n        while self.nodes[at as usize].key != key {\n            let node = &mut self.nodes[at as usize];\n            node.size -= 1;\n            side = usize::from(key > node.key);\n            (up, at) = (at, node.kids[side]);\n        }\n        if !self.nodes[at as usize].kids.contains(&0) {\n            // Dva deteta: na ovo mesto dolazi prvi veći ključ, a iz stabla\n            // izlazi njegov čvor. On nema levo dete.\n            let goal = at as usize;\n            self.nodes[goal].size -= 1;\n            (up, side, at) = (at, 1, self.nodes[goal].kids[1]);\n            while self.nodes[at as usize].kids[0] != 0 {\n                self.nodes[at as usize].size -= 1;\n                (up, side, at) = (at, 0, self.nodes[at as usize].kids[0]);\n            }\n            self.nodes[goal].key = self.nodes[at as usize].key;\n        }\n        // Najviše jedno dete, i ono dolazi na mesto obrisanog.\n        let [left, right] = self.nodes[at as usize].kids;\n        self.hang(up, side, left.max(right));\n        self.free.push(at);\n        true\n    }\n\n    fn hang(&mut self, up: u32, side: usize, at: u32) {\n        if up == 0 {\n            self.root = at;\n        } else {\n            self.nodes[up as usize].kids[side] = at;\n        }\n    }\n\n    /// Ključ koji ima tačno `k` manjih od sebe.\n    pub fn kth(&self, mut k: usize) -> Option<i32> {\n        let mut at = self.root;\n        while at != 0 {\n            let node = &self.nodes[at as usize];\n            // Toliko ih je u ovom podstablu ispred samog čvora.\n            let before = self.size(node.kids[0]);\n            if k == before {\n                return Some(node.key);\n            }\n            let right = k > before;\n            if right {\n                // Levi i sam čvor su preskočeni.\n                k -= before + 1;\n            }\n            at = node.kids[usize::from(right)];\n        }\n        None\n    }\n\n    /// Koliko je ključeva manjih od `key`.\n    pub fn rank(&self, key: i32) -> usize {\n        let (mut at, mut smaller) = (self.root, 0);\n        while at != 0 {\n            let node = &self.nodes[at as usize];\n            let right = key > node.key;\n            if right {\n                smaller += self.size(node.kids[0]) + 1;\n            }\n            at = node.kids[usize::from(right)];\n        }\n        smaller\n    }\n\n    /// Bez rekurzije, jer stablo sme da bude duboko koliko ima ključeva.\n    pub fn to_vec(&self) -> Vec<i32> {\n        let (mut keys, mut waiting) = (Vec::new(), Vec::new());\n        let mut at = self.root;\n        loop {\n            while at != 0 {\n                waiting.push(at);\n                at = self.nodes[at as usize].kids[0];\n            }\n            let Some(next) = waiting.pop() else {\n                return keys;\n            };\n            keys.push(self.nodes[next as usize].key);\n            at = self.nodes[next as usize].kids[1];\n        }\n    }\n}\n\nimpl Default for Counted {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n",
  "sorted": "#[derive(Default)]\npub struct Sorted {\n    /// Uvek od najmanjeg do najvećeg, bez ponavljanja.\n    keys: Vec<i32>,\n}\n\nimpl Sorted {\n    pub fn new() -> Self {\n        Self::default()\n    }\n\n    pub fn len(&self) -> usize {\n        self.keys.len()\n    }\n\n    pub fn is_empty(&self) -> bool {\n        self.keys.is_empty()\n    }\n\n    pub fn contains(&self, key: i32) -> bool {\n        self.keys.binary_search(&key).is_ok()\n    }\n\n    /// Vraća `false` ako ključ već postoji.\n    pub fn insert(&mut self, key: i32) -> bool {\n        // `Err` nosi mesto na koje bi ključ trebalo da dođe.\n        let Err(at) = self.keys.binary_search(&key) else {\n            return false;\n        };\n        // Svi veći se pomere za jedno mesto udesno.\n        self.keys.insert(at, key);\n        true\n    }\n\n    /// Vraća `false` ako ključa nema.\n    pub fn remove(&mut self, key: i32) -> bool {\n        let Ok(at) = self.keys.binary_search(&key) else {\n            return false;\n        };\n        // Svi veći se vrate za jedno mesto ulevo.\n        self.keys.remove(at);\n        true\n    }\n\n    /// Ključ koji ima tačno `k` manjih od sebe.\n    pub fn kth(&self, k: usize) -> Option<i32> {\n        self.keys.get(k).copied()\n    }\n\n    /// Koliko je ključeva manjih od `key`.\n    pub fn rank(&self, key: i32) -> usize {\n        self.keys.partition_point(|&other| other < key)\n    }\n\n    pub fn to_vec(&self) -> Vec<i32> {\n        self.keys.clone()\n    }\n}\n",
  "treap": "struct Node {\n    key: i32,\n    /// Slučajan broj. Nijedno dete nije važnije od svog roditelja.\n    priority: u32,\n    /// Broj čvorova u podstablu, zajedno sa ovim.\n    size: u32,\n    /// Levo su manji, desno veći. Broj 0 znači da deteta nema.\n    kids: [u32; 2],\n}\n\npub struct Treap {\n    /// Čvor 0 stoji umesto deteta kog nema, pa mu je veličina uvek 0.\n    nodes: Vec<Node>,\n    root: u32,\n    /// Mesta obrisanih čvorova, za ponovnu upotrebu.\n    free: Vec<u32>,\n    random: u32,\n}\n\nimpl Treap {\n    pub fn new() -> Self {\n        let nobody = Node {\n            key: 0,\n            priority: 0,\n            size: 0,\n            kids: [0; 2],\n        };\n        Self {\n            nodes: vec![nobody],\n            root: 0,\n            free: Vec::new(),\n            random: 0x92D6_8CA2,\n        }\n    }\n\n    pub fn len(&self) -> usize {\n        self.size(self.root)\n    }\n\n    pub fn is_empty(&self) -> bool {\n        self.root == 0\n    }\n\n    fn size(&self, at: u32) -> usize {\n        self.nodes[at as usize].size as usize\n    }\n\n    pub fn contains(&self, key: i32) -> bool {\n        // Važnosti ovde nemaju nikakvu ulogu.\n        let mut at = self.root;\n        while at != 0 {\n            let node = &self.nodes[at as usize];\n            if node.key == key {\n                return true;\n            }\n            at = node.kids[usize::from(key > node.key)];\n        }\n        false\n    }\n\n    /// Vraća `false` ako ključ već postoji.\n    pub fn insert(&mut self, key: i32) -> bool {\n        if self.contains(key) {\n            return false;\n        }\n        let priority = self.roll();\n        let (mut up, mut side, mut at) = (0, 0, self.root);\n        // Važniji od novog ostaju iznad njega.\n        while at != 0 && self.nodes[at as usize].priority >= priority {\n            let node = &mut self.nodes[at as usize];\n            node.size += 1;\n            side = usize::from(key > node.key);\n            (up, at) = (at, node.kids[side]);\n        }\n        // Ostatak ide ispod: manji levo, veći desno.\n        let kids = self.split(at, key);\n        let node = Node {\n            key,\n            priority,\n            size: 1,\n            kids,\n        };\n        let new = match self.free.pop() {\n            Some(old) => {\n                self.nodes[old as usize] = node;\n                old\n            }\n            None => {\n                self.nodes.push(node);\n                (self.nodes.len() - 1) as u32\n            }\n        };\n        self.recount(new);\n        self.hang(up, side, new);\n        true\n    }\n\n    /// Vraća `false` ako ključa nema.\n    pub fn remove(&mut self, key: i32) -> bool {\n        if !self.contains(key) {\n            return false;\n        }\n        let (mut up, mut side, mut at) = (0, 0, self.root);\n        while self.nodes[at as usize].key != key {\n            let node = &mut self.nodes[at as usize];\n            node.size -= 1;\n            side = usize::from(key > node.key);\n            (up, at) = (at, node.kids[side]);\n        }\n        // Dva deteta se spoje u jedno podstablo, i ono dolazi na to mesto.\n        let [left, right] = self.nodes[at as usize].kids;\n        let joined = self.merge(left, right);\n        self.hang(up, side, joined);\n        self.free.push(at);\n        true\n    }\n\n    /// Deli podstablo na manje od `key` i ostale. Dubina rekurzije je\n    /// dužina jednog puta.\n    fn split(&mut self, at: u32, key: i32) -> [u32; 2] {\n        if at == 0 {\n            return [0, 0];\n        }\n        let side = usize::from(key > self.nodes[at as usize].key);\n        let next = self.nodes[at as usize].kids[side];\n        let mut parts = self.split(next, key);\n        // Čvor i njegovo drugo dete ostaju zajedno. Sa strane gde je\n        // sečeno dobija nazad ono što pripada njegovom delu.\n        self.nodes[at as usize].kids[side] = parts[1 - side];\n        parts[1 - side] = at;\n        self.recount(at);\n        parts\n    }\n\n    /// Spaja dva podstabla; svaki ključ iz `left` je manji od svakog iz\n    /// `right`.\n    fn merge(&mut self, left: u32, right: u32) -> u32 {\n        if left == 0 || right == 0 {\n            // Jedan je 0, pa je veći broj onaj drugi.\n            return left.max(right);\n        }\n        let priority = |at: u32| self.nodes[at as usize].priority;\n        // Na vrhu ostaje važniji, a drugi se spaja sa jednim detetom.\n        let top = if priority(left) >= priority(right) {\n            let inner = self.nodes[left as usize].kids[1];\n            self.nodes[left as usize].kids[1] = self.merge(inner, right);\n            left\n        } else {\n            let inner = self.nodes[right as usize].kids[0];\n            self.nodes[right as usize].kids[0] = self.merge(left, inner);\n            right\n        };\n        self.recount(top);\n        top\n    }\n\n    /// Veličina se računa samo iz dece, pa popravka ide odozdo naviše.\n    fn recount(&mut self, at: u32) {\n        let [left, right] = self.nodes[at as usize].kids;\n        let size = self.size(left) + self.size(right) + 1;\n        self.nodes[at as usize].size = size as u32;\n    }\n\n    fn hang(&mut self, up: u32, side: usize, at: u32) {\n        if up == 0 {\n            self.root = at;\n        } else {\n            self.nodes[up as usize].kids[side] = at;\n        }\n    }\n\n    /// Sledeći slučajan broj (xorshift).\n    fn roll(&mut self) -> u32 {\n        self.random ^= self.random << 13;\n        self.random ^= self.random >> 17;\n        self.random ^= self.random << 5;\n        self.random\n    }\n\n    /// Ključ koji ima tačno `k` manjih od sebe.\n    pub fn kth(&self, mut k: usize) -> Option<i32> {\n        let mut at = self.root;\n        while at != 0 {\n            let node = &self.nodes[at as usize];\n            // Toliko ih je u ovom podstablu ispred samog čvora.\n            let before = self.size(node.kids[0]);\n            if k == before {\n                return Some(node.key);\n            }\n            let right = k > before;\n            if right {\n                // Levi i sam čvor su preskočeni.\n                k -= before + 1;\n            }\n            at = node.kids[usize::from(right)];\n        }\n        None\n    }\n\n    /// Koliko je ključeva manjih od `key`.\n    pub fn rank(&self, key: i32) -> usize {\n        let (mut at, mut smaller) = (self.root, 0);\n        while at != 0 {\n            let node = &self.nodes[at as usize];\n            let right = key > node.key;\n            if right {\n                smaller += self.size(node.kids[0]) + 1;\n            }\n            at = node.kids[usize::from(right)];\n        }\n        smaller\n    }\n\n    pub fn to_vec(&self) -> Vec<i32> {\n        let (mut keys, mut waiting) = (Vec::new(), Vec::new());\n        let mut at = self.root;\n        loop {\n            while at != 0 {\n                waiting.push(at);\n                at = self.nodes[at as usize].kids[0];\n            }\n            let Some(next) = waiting.pop() else {\n                return keys;\n            };\n            keys.push(self.nodes[next as usize].key);\n            at = self.nodes[next as usize].kids[1];\n        }\n    }\n\n    /// Broj zauzetih mesta za čvorove, i praznih koja čekaju.\n    pub fn places(&self) -> usize {\n        self.nodes.len()\n    }\n\n    /// Za svaki čvor, redom po ključu: ključ, dubina i važnost.\n    pub fn shape(&self) -> Vec<(i32, usize, u32)> {\n        let (mut shape, mut waiting) = (Vec::new(), vec![(self.root, 0)]);\n        while let Some((at, depth)) = waiting.pop() {\n            if at != 0 {\n                let node = &self.nodes[at as usize];\n                shape.push((node.key, depth, node.priority));\n                waiting.extend(node.kids.map(|kid| (kid, depth + 1)));\n            }\n        }\n        shape.sort_unstable();\n        shape\n    }\n}\n\nimpl Default for Treap {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n"
 },
 "bench": {
  "rang": [
   {
    "n": 100,
    "sorted": 47.5,
    "counted": 165,
    "treap": 113.4,
    "red_black": null,
    "std": 113.9
   },
   {
    "n": 1000,
    "sorted": 92.1,
    "counted": 157.2,
    "treap": 158.8,
    "red_black": null,
    "std": 528.4
   },
   {
    "n": 10000,
    "sorted": 463.8,
    "counted": 188.7,
    "treap": 227.2,
    "red_black": null,
    "std": 5273
   },
   {
    "n": 100000,
    "sorted": 5804.8,
    "counted": 294.7,
    "treap": 406.3,
    "red_black": null,
    "std": null
   },
   {
    "n": 1000000,
    "sorted": null,
    "counted": 494.3,
    "treap": 751.8,
    "red_black": null,
    "std": null
   }
  ],
  "uzlazno": [
   {
    "n": 100,
    "sorted": 18,
    "counted": 514.9,
    "treap": 43.8,
    "red_black": 58.4,
    "std": 32.8
   },
   {
    "n": 1000,
    "sorted": 35.2,
    "counted": 5099.4,
    "treap": 81.1,
    "red_black": 78,
    "std": 58.6
   },
   {
    "n": 10000,
    "sorted": 35.2,
    "counted": 51063.4,
    "treap": 110.1,
    "red_black": 102.8,
    "std": 71.1
   },
   {
    "n": 100000,
    "sorted": 51.8,
    "counted": null,
    "treap": 140.2,
    "red_black": 159.6,
    "std": 85
   },
   {
    "n": 1000000,
    "sorted": 70.5,
    "counted": null,
    "treap": 177.5,
    "red_black": 277.9,
    "std": 97.2
   }
  ],
  "dodavanje": [
   {
    "n": 100,
    "sorted": 36.4,
    "counted": 74.1,
    "treap": 107.4,
    "red_black": 80.3,
    "std": 49.6
   },
   {
    "n": 1000,
    "sorted": 71.3,
    "counted": 124.2,
    "treap": 158.8,
    "red_black": 101.9,
    "std": 67.7
   },
   {
    "n": 10000,
    "sorted": 349,
    "counted": 186.4,
    "treap": 235.1,
    "red_black": 138.6,
    "std": 84.1
   },
   {
    "n": 100000,
    "sorted": 4030.6,
    "counted": 290.1,
    "treap": 396.3,
    "red_black": 233.3,
    "std": 112.3
   },
   {
    "n": 1000000,
    "sorted": null,
    "counted": 467.7,
    "treap": 618.8,
    "red_black": 386.1,
    "std": 169.4
   }
  ],
  "kti": [
   {
    "n": 100,
    "sorted": 32.7,
    "counted": 94.8,
    "treap": 99.2,
    "red_black": null,
    "std": 163.2
   },
   {
    "n": 1000,
    "sorted": 32.9,
    "counted": 124,
    "treap": 124.3,
    "red_black": null,
    "std": 1289.3
   },
   {
    "n": 10000,
    "sorted": 33.2,
    "counted": 167.6,
    "treap": 179.5,
    "red_black": null,
    "std": 15796.6
   },
   {
    "n": 100000,
    "sorted": 33.4,
    "counted": 288.2,
    "treap": 379,
    "red_black": null,
    "std": null
   },
   {
    "n": 1000000,
    "sorted": null,
    "counted": 540.9,
    "treap": 782.8,
    "red_black": null,
    "std": null
   }
  ],
  "memorija": [
   {
    "n": 100,
    "sorted": 5.1,
    "counted": 20.5,
    "treap": 25.6,
    "red_black": null,
    "std": 8.2
   },
   {
    "n": 1000,
    "sorted": 4.1,
    "counted": 16.4,
    "treap": 20.5,
    "red_black": null,
    "std": 9.9
   },
   {
    "n": 10000,
    "sorted": 6.6,
    "counted": 26.2,
    "treap": 32.8,
    "red_black": null,
    "std": 8.9
   },
   {
    "n": 100000,
    "sorted": 5.2,
    "counted": 21,
    "treap": 26.2,
    "red_black": null,
    "std": 9
   },
   {
    "n": 1000000,
    "sorted": null,
    "counted": 16.8,
    "treap": 21,
    "red_black": null,
    "std": 9
   }
  ],
  "premestanje": [
   {
    "n": 100,
    "vec": 125.8,
    "sequence": 740.2
   },
   {
    "n": 1000,
    "vec": 305.8,
    "sequence": 1102.3
   },
   {
    "n": 10000,
    "vec": 1600.3,
    "sequence": 1571.7
   },
   {
    "n": 100000,
    "vec": 17136,
    "sequence": 2443.4
   },
   {
    "n": 1000000,
    "vec": 211550.5,
    "sequence": 3542.3
   }
  ]
 },
 "concepts": []
};
