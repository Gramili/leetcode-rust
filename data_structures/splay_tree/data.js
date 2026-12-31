// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "move_to_root": "struct Node {\n    key: i32,\n    /// Levo su manji, desno veći. Broj 0 znači da deteta nema.\n    kids: [u32; 2],\n}\n\npub struct MoveToRoot {\n    /// Čvor 0 stoji umesto deteta kog nema.\n    nodes: Vec<Node>,\n    root: u32,\n    /// Put poslednje pretrage, od korena. Pamti se da se ne bi svaki put\n    /// zauzimala nova memorija.\n    path: Vec<u32>,\n    /// Mesta obrisanih čvorova, za ponovnu upotrebu.\n    free: Vec<u32>,\n}\n\nimpl MoveToRoot {\n    pub fn new() -> Self {\n        let nobody = Node {\n            key: 0,\n            kids: [0; 2],\n        };\n        Self {\n            nodes: vec![nobody],\n            root: 0,\n            path: Vec::new(),\n            free: Vec::new(),\n        }\n    }\n\n    /// Traži se `&mut self`: i čitanje premešta čvorove.\n    pub fn contains(&mut self, key: i32) -> bool {\n        self.find(key);\n        self.raise();\n        // Ako ključ postoji, sada je u korenu.\n        self.root != 0 && self.nodes[self.root as usize].key == key\n    }\n\n    /// U `path` upiše put do ključa, ili do mesta gde bi stajao.\n    fn find(&mut self, key: i32) {\n        self.path.clear();\n        let mut at = self.root;\n        while at != 0 {\n            self.path.push(at);\n            let node = &self.nodes[at as usize];\n            if node.key == key {\n                break;\n            }\n            at = node.kids[usize::from(key > node.key)];\n        }\n    }\n\n    /// Poslednji sa puta se penje do korena, jedna rotacija po koraku.\n    fn raise(&mut self) {\n        let Some(at) = self.path.pop() else {\n            return;\n        };\n        self.root = at;\n        while let Some(up) = self.path.pop() {\n            // Zamenjuje se samo sa roditeljem. Ostali sa puta ostaju u\n            // istom odnosu, dakle jedan ispod drugog kao i pre.\n            let side = self.side(up, at);\n            self.rotate(up, side);\n            if let Some(&above) = self.path.last() {\n                let place = self.side(above, up);\n                self.nodes[above as usize].kids[place] = at;\n            }\n        }\n    }\n\n    /// Dete na strani `side` dolazi iznad čvora `low`, i vraća se njegov\n    /// broj. Ko je bio između njih, menja roditelja.\n    fn rotate(&mut self, low: u32, side: usize) -> u32 {\n        let high = self.nodes[low as usize].kids[side];\n        let middle = self.nodes[high as usize].kids[1 - side];\n        self.nodes[low as usize].kids[side] = middle;\n        self.nodes[high as usize].kids[1 - side] = low;\n        high\n    }\n\n    /// Na kojoj je strani čvora `up` njegovo dete `at`.\n    fn side(&self, up: u32, at: u32) -> usize {\n        usize::from(self.nodes[up as usize].kids[1] == at)\n    }\n\n    /// Vraća `false` ako ključ već postoji.\n    pub fn insert(&mut self, key: i32) -> bool {\n        if self.contains(key) {\n            return false;\n        }\n        // U korenu je sada sused novog ključa: prvi manji ili prvi veći.\n        // Novi dolazi iznad njega, a jedno njegovo dete prelazi novom.\n        let mut kids = [self.root; 2];\n        if self.root != 0 {\n            let old = &mut self.nodes[self.root as usize];\n            let side = usize::from(key > old.key);\n            kids[side] = std::mem::take(&mut old.kids[side]);\n        }\n        let node = Node { key, kids };\n        self.root = match self.free.pop() {\n            Some(old) => {\n                self.nodes[old as usize] = node;\n                old\n            }\n            None => {\n                self.nodes.push(node);\n                (self.nodes.len() - 1) as u32\n            }\n        };\n        true\n    }\n\n    /// Vraća `false` ako ključa nema.\n    pub fn remove(&mut self, key: i32) -> bool {\n        if !self.contains(key) {\n            return false;\n        }\n        let gone = self.root;\n        let [left, right] = self.nodes[gone as usize].kids;\n        self.free.push(gone);\n        self.root = left;\n        if left == 0 {\n            self.root = right;\n            return true;\n        }\n        // Svi levi su manji od `key`, pa ova pretraga na vrh dovede\n        // najveći od njih. On nema desno dete, i tu staje desna strana.\n        self.contains(key);\n        self.nodes[self.root as usize].kids[1] = right;\n        true\n    }\n\n    /// Bez rekurzije, jer stablo sme da bude duboko koliko ima ključeva.\n    pub fn to_vec(&self) -> Vec<i32> {\n        let (mut keys, mut waiting) = (Vec::new(), Vec::new());\n        let mut at = self.root;\n        loop {\n            while at != 0 {\n                waiting.push(at);\n                at = self.nodes[at as usize].kids[0];\n            }\n            let Some(next) = waiting.pop() else {\n                return keys;\n            };\n            keys.push(self.nodes[next as usize].key);\n            at = self.nodes[next as usize].kids[1];\n        }\n    }\n\n    /// Koliko čvorova prolazi pretraga za `key`. Stablo se ne menja.\n    pub fn steps(&self, key: i32) -> usize {\n        let (mut at, mut count) = (self.root, 0);\n        while at != 0 {\n            count += 1;\n            let node = &self.nodes[at as usize];\n            if node.key == key {\n                break;\n            }\n            at = node.kids[usize::from(key > node.key)];\n        }\n        count\n    }\n\n    /// Najdublji ključ, i broj čvorova na putu do njega.\n    pub fn deepest(&self) -> Option<(i32, usize)> {\n        let (mut best, mut waiting) = (None, vec![(self.root, 1)]);\n        while let Some((at, depth)) = waiting.pop() {\n            if at != 0 {\n                let node = &self.nodes[at as usize];\n                if best.is_none_or(|(_, most)| depth > most) {\n                    best = Some((node.key, depth));\n                }\n                waiting.extend(node.kids.map(|kid| (kid, depth + 1)));\n            }\n        }\n        best\n    }\n}\n\nimpl Default for MoveToRoot {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n",
  "sorted": "#[derive(Default)]\npub struct Sorted {\n    /// Uvek od najmanjeg do najvećeg, bez ponavljanja.\n    keys: Vec<i32>,\n}\n\nimpl Sorted {\n    pub fn new() -> Self {\n        Self::default()\n    }\n\n    /// Dovoljno je `&self`: pretraga ništa ne menja.\n    pub fn contains(&self, key: i32) -> bool {\n        let (mut low, mut high) = (0, self.keys.len());\n        while low < high {\n            let middle = low + (high - low) / 2;\n            if self.keys[middle] == key {\n                return true;\n            }\n            // Druga polovina otpada cela.\n            if self.keys[middle] < key {\n                low = middle + 1;\n            } else {\n                high = middle;\n            }\n        }\n        false\n    }\n\n    /// Vraća `false` ako ključ već postoji.\n    pub fn insert(&mut self, key: i32) -> bool {\n        let at = self.keys.partition_point(|&other| other < key);\n        let new = self.keys.get(at) != Some(&key);\n        if new {\n            // Svi veći se pomere za jedno mesto udesno.\n            self.keys.insert(at, key);\n        }\n        new\n    }\n\n    /// Vraća `false` ako ključa nema.\n    pub fn remove(&mut self, key: i32) -> bool {\n        let found = self.keys.binary_search(&key);\n        found.map(|at| self.keys.remove(at)).is_ok()\n    }\n\n    pub fn to_vec(&self) -> Vec<i32> {\n        self.keys.clone()\n    }\n}\n",
  "splay_tree": "struct Node {\n    key: i32,\n    /// Levo su manji, desno veći. Broj 0 znači da deteta nema.\n    kids: [u32; 2],\n}\n\npub struct SplayTree {\n    /// Čvor 0 stoji umesto deteta kog nema.\n    nodes: Vec<Node>,\n    root: u32,\n    /// Put poslednje pretrage, od korena. Pamti se da se ne bi svaki put\n    /// zauzimala nova memorija.\n    path: Vec<u32>,\n    /// Mesta obrisanih čvorova, za ponovnu upotrebu.\n    free: Vec<u32>,\n}\n\nimpl SplayTree {\n    pub fn new() -> Self {\n        let nobody = Node {\n            key: 0,\n            kids: [0; 2],\n        };\n        Self {\n            nodes: vec![nobody],\n            root: 0,\n            path: Vec::new(),\n            free: Vec::new(),\n        }\n    }\n\n    /// Traži se `&mut self`: i čitanje premešta čvorove.\n    pub fn contains(&mut self, key: i32) -> bool {\n        self.find(key);\n        self.splay();\n        // Ako ključ postoji, sada je u korenu.\n        self.root != 0 && self.nodes[self.root as usize].key == key\n    }\n\n    /// U `path` upiše put do ključa, ili do mesta gde bi stajao.\n    fn find(&mut self, key: i32) {\n        self.path.clear();\n        let mut at = self.root;\n        while at != 0 {\n            self.path.push(at);\n            let node = &self.nodes[at as usize];\n            if node.key == key {\n                break;\n            }\n            at = node.kids[usize::from(key > node.key)];\n        }\n    }\n\n    /// Poslednji sa puta se penje do korena, po dva nivoa u koraku.\n    fn splay(&mut self) {\n        let Some(at) = self.path.pop() else {\n            return;\n        };\n        self.root = at;\n        while let Some(up) = self.path.pop() {\n            let side = self.side(up, at);\n            let Some(top) = self.path.pop() else {\n                // Zig: roditelj je koren, pa ostaje samo jedan nivo.\n                self.rotate(up, side);\n                break;\n            };\n            // Ko je držao `top`, posle koraka drži `at`.\n            let hold = self.path.last().copied();\n            let place = hold.map(|above| self.side(above, top));\n            let bend = self.side(top, up);\n            if bend == side {\n                // Zig-zig, ista strana: prvo se okreće gornja veza.\n                self.rotate(top, bend);\n                self.rotate(up, side);\n            } else {\n                // Zig-zag, dve strane: dve rotacije oko istog čvora.\n                self.nodes[top as usize].kids[bend] = self.rotate(up, side);\n                self.rotate(top, bend);\n            }\n            if let (Some(above), Some(place)) = (hold, place) {\n                self.nodes[above as usize].kids[place] = at;\n            }\n        }\n    }\n\n    /// Dete na strani `side` dolazi iznad čvora `low`, i vraća se njegov\n    /// broj. Ko je bio između njih, menja roditelja.\n    fn rotate(&mut self, low: u32, side: usize) -> u32 {\n        let high = self.nodes[low as usize].kids[side];\n        let middle = self.nodes[high as usize].kids[1 - side];\n        self.nodes[low as usize].kids[side] = middle;\n        self.nodes[high as usize].kids[1 - side] = low;\n        high\n    }\n\n    /// Na kojoj je strani čvora `up` njegovo dete `at`.\n    fn side(&self, up: u32, at: u32) -> usize {\n        usize::from(self.nodes[up as usize].kids[1] == at)\n    }\n\n    /// Vraća `false` ako ključ već postoji.\n    pub fn insert(&mut self, key: i32) -> bool {\n        if self.contains(key) {\n            return false;\n        }\n        // U korenu je sada sused novog ključa: prvi manji ili prvi veći.\n        // Novi dolazi iznad njega, a jedno njegovo dete prelazi novom.\n        let mut kids = [self.root; 2];\n        if self.root != 0 {\n            let old = &mut self.nodes[self.root as usize];\n            let side = usize::from(key > old.key);\n            kids[side] = std::mem::take(&mut old.kids[side]);\n        }\n        let node = Node { key, kids };\n        self.root = match self.free.pop() {\n            Some(old) => {\n                self.nodes[old as usize] = node;\n                old\n            }\n            None => {\n                self.nodes.push(node);\n                (self.nodes.len() - 1) as u32\n            }\n        };\n        true\n    }\n\n    /// Vraća `false` ako ključa nema.\n    pub fn remove(&mut self, key: i32) -> bool {\n        if !self.contains(key) {\n            return false;\n        }\n        let gone = self.root;\n        let [left, right] = self.nodes[gone as usize].kids;\n        self.free.push(gone);\n        self.root = left;\n        if left == 0 {\n            self.root = right;\n            return true;\n        }\n        // Svi levi su manji od `key`, pa ova pretraga na vrh dovede\n        // najveći od njih. On nema desno dete, i tu staje desna strana.\n        self.contains(key);\n        self.nodes[self.root as usize].kids[1] = right;\n        true\n    }\n\n    /// Bez rekurzije, jer stablo sme da bude duboko koliko ima ključeva.\n    pub fn to_vec(&self) -> Vec<i32> {\n        let (mut keys, mut waiting) = (Vec::new(), Vec::new());\n        let mut at = self.root;\n        loop {\n            while at != 0 {\n                waiting.push(at);\n                at = self.nodes[at as usize].kids[0];\n            }\n            let Some(next) = waiting.pop() else {\n                return keys;\n            };\n            keys.push(self.nodes[next as usize].key);\n            at = self.nodes[next as usize].kids[1];\n        }\n    }\n\n    /// Koliko čvorova prolazi pretraga za `key`. Stablo se ne menja.\n    pub fn steps(&self, key: i32) -> usize {\n        let (mut at, mut count) = (self.root, 0);\n        while at != 0 {\n            count += 1;\n            let node = &self.nodes[at as usize];\n            if node.key == key {\n                break;\n            }\n            at = node.kids[usize::from(key > node.key)];\n        }\n        count\n    }\n\n    /// Najdublji ključ, i broj čvorova na putu do njega.\n    pub fn deepest(&self) -> Option<(i32, usize)> {\n        let (mut best, mut waiting) = (None, vec![(self.root, 1)]);\n        while let Some((at, depth)) = waiting.pop() {\n            if at != 0 {\n                let node = &self.nodes[at as usize];\n                if best.is_none_or(|(_, most)| depth > most) {\n                    best = Some((node.key, depth));\n                }\n                waiting.extend(node.kids.map(|kid| (kid, depth + 1)));\n            }\n        }\n        best\n    }\n}\n\nimpl Default for SplayTree {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n"
 },
 "bench": {
  "cipf": [
   {
    "n": 100,
    "sorted": 38.8,
    "move_to_root": 65.5,
    "splay_tree": 81.3,
    "std": 37
   },
   {
    "n": 1000,
    "sorted": 52.3,
    "move_to_root": 94.3,
    "splay_tree": 113.9,
    "std": 55.5
   },
   {
    "n": 10000,
    "sorted": 70,
    "move_to_root": 131.2,
    "splay_tree": 157.4,
    "std": 73.9
   },
   {
    "n": 100000,
    "sorted": 99.7,
    "move_to_root": 189.1,
    "splay_tree": 229.3,
    "std": 102.7
   },
   {
    "n": 1000000,
    "sorted": 152.9,
    "move_to_root": 251.8,
    "splay_tree": 294.4,
    "std": 160.5
   }
  ],
  "sesija": [
   {
    "n": 100,
    "sorted": 36.9,
    "move_to_root": 43.9,
    "splay_tree": 51.2,
    "std": 36.4
   },
   {
    "n": 1000,
    "sorted": 43.7,
    "move_to_root": 46.2,
    "splay_tree": 52.6,
    "std": 50.4
   },
   {
    "n": 10000,
    "sorted": 51.9,
    "move_to_root": 47.1,
    "splay_tree": 53.2,
    "std": 61.2
   },
   {
    "n": 100000,
    "sorted": 61.5,
    "move_to_root": 47.4,
    "splay_tree": 53.7,
    "std": 71.1
   },
   {
    "n": 1000000,
    "sorted": 71.2,
    "move_to_root": 47.4,
    "splay_tree": 53.7,
    "std": 79.5
   }
  ],
  "ravnomerno": [
   {
    "n": 100,
    "sorted": 45.5,
    "move_to_root": 87.2,
    "splay_tree": 101.5,
    "std": 41.1
   },
   {
    "n": 1000,
    "sorted": 64.7,
    "move_to_root": 131.6,
    "splay_tree": 157.3,
    "std": 61.2
   },
   {
    "n": 10000,
    "sorted": 85.5,
    "move_to_root": 195.9,
    "splay_tree": 235.8,
    "std": 80.7
   },
   {
    "n": 100000,
    "sorted": 117.8,
    "move_to_root": 339.7,
    "splay_tree": 395.3,
    "std": 116.9
   },
   {
    "n": 1000000,
    "sorted": 181.4,
    "move_to_root": 549.8,
    "splay_tree": 589.4,
    "std": 187.1
   }
  ],
  "redom": [
   {
    "n": 100,
    "sorted": 21.6,
    "move_to_root": 479.2,
    "splay_tree": 61.7,
    "std": 24.9
   },
   {
    "n": 1000,
    "sorted": 39,
    "move_to_root": 4438.4,
    "splay_tree": 47.5,
    "std": 39.1
   },
   {
    "n": 10000,
    "sorted": 50.4,
    "move_to_root": 55525.6,
    "splay_tree": 53.5,
    "std": 48.1
   },
   {
    "n": 100000,
    "sorted": 56,
    "move_to_root": null,
    "splay_tree": 89.2,
    "std": 56.8
   },
   {
    "n": 1000000,
    "sorted": 60.8,
    "move_to_root": null,
    "splay_tree": 197.1,
    "std": 71.1
   }
  ],
  "smena": [
   {
    "n": 100,
    "sorted": 49,
    "move_to_root": 131.4,
    "splay_tree": 150,
    "std": 56.8
   },
   {
    "n": 1000,
    "sorted": 118.9,
    "move_to_root": 213.5,
    "splay_tree": 234.6,
    "std": 89.2
   },
   {
    "n": 10000,
    "sorted": 685.9,
    "move_to_root": 303,
    "splay_tree": 332.6,
    "std": 109.2
   },
   {
    "n": 100000,
    "sorted": 8740.8,
    "move_to_root": 496,
    "splay_tree": 541.4,
    "std": 148.8
   },
   {
    "n": 1000000,
    "sorted": 107528.8,
    "move_to_root": 864.9,
    "splay_tree": 930,
    "std": 236.9
   }
  ]
 },
 "concepts": []
};
