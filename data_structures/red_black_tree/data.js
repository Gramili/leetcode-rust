// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "rebuilt": "use std::cmp::Ordering;\nuse std::ops::{Index, IndexMut};\n\n/// Redni broj koji ne vodi nikud: deteta nema.\nconst NONE: u32 = u32::MAX;\n\nstruct Node {\n    key: i32,\n    /// Levo su manji ključevi, desno veći.\n    kids: [u32; 2],\n}\n\n/// Čvorovi u jednom nizu. Redni broj od četiri bajta umesto osam drži čvor\n/// malim, a `nodes[at]` i dalje radi.\nstruct Nodes(Vec<Node>);\n\nimpl Index<u32> for Nodes {\n    type Output = Node;\n    fn index(&self, at: u32) -> &Node {\n        &self.0[at as usize]\n    }\n}\n\nimpl IndexMut<u32> for Nodes {\n    fn index_mut(&mut self, at: u32) -> &mut Node {\n        &mut self.0[at as usize]\n    }\n}\n\npub struct RebuiltTree {\n    nodes: Nodes,\n    root: u32,\n    /// Mesta obrisanih čvorova, za ponovnu upotrebu.\n    free: Vec<u32>,\n}\n\nimpl RebuiltTree {\n    pub fn new() -> Self {\n        Self {\n            nodes: Nodes(Vec::new()),\n            root: NONE,\n            free: Vec::new(),\n        }\n    }\n\n    pub fn contains(&self, key: i32) -> bool {\n        let mut at = self.root;\n        while at != NONE {\n            let node = &self.nodes[at];\n            at = match key.cmp(&node.key) {\n                Ordering::Equal => return true,\n                Ordering::Less => node.kids[0],\n                Ordering::Greater => node.kids[1],\n            };\n        }\n        false\n    }\n\n    /// Vraća `false` ako ključ već postoji.\n    pub fn insert(&mut self, key: i32) -> bool {\n        let (mut up, mut side, mut at) = (NONE, 0, self.root);\n        let mut depth = 1;\n        while at != NONE {\n            let next = match key.cmp(&self.nodes[at].key) {\n                Ordering::Equal => return false,\n                Ordering::Less => 0,\n                Ordering::Greater => 1,\n            };\n            (up, side, at) = (at, next, self.nodes[at].kids[next]);\n            depth += 1;\n        }\n        let new = self.place(key);\n        self.hang(up, side, new);\n        // Najmanja moguća visina je broj binarnih cifara broja ključeva.\n        let count = self.nodes.0.len() - self.free.len();\n        let lowest = (usize::BITS - count.leading_zeros()) as usize;\n        if depth > 2 * lowest {\n            self.rebuild();\n        }\n        true\n    }\n\n    /// Svi ključevi po redu, pa novo stablo najmanje visine.\n    fn rebuild(&mut self) {\n        let keys = self.to_vec();\n        self.nodes.0.clear();\n        self.free.clear();\n        self.root = self.plant(&keys);\n    }\n\n    /// Srednji ključ je koren, a polovine su njegova deca.\n    fn plant(&mut self, keys: &[i32]) -> u32 {\n        if keys.is_empty() {\n            return NONE;\n        }\n        let mid = keys.len() / 2;\n        let at = self.place(keys[mid]);\n        let left = self.plant(&keys[..mid]);\n        let right = self.plant(&keys[mid + 1..]);\n        self.nodes[at].kids = [left, right];\n        at\n    }\n\n    /// Vraća `false` ako ključa nema.\n    pub fn remove(&mut self, key: i32) -> bool {\n        // Mesto na kome piše ko je trenutni čvor: roditelj i strana.\n        let (mut up, mut side, mut at) = (NONE, 0, self.root);\n        loop {\n            if at == NONE {\n                return false;\n            }\n            let next = match key.cmp(&self.nodes[at].key) {\n                Ordering::Equal => break,\n                Ordering::Less => 0,\n                Ordering::Greater => 1,\n            };\n            (up, side, at) = (at, next, self.nodes[at].kids[next]);\n        }\n        if !self.nodes[at].kids.contains(&NONE) {\n            // Dva deteta: na ovo mesto dolazi prvi veći ključ, a briše se\n            // njegov čvor. On nema levo dete.\n            let goal = at;\n            (up, side, at) = (at, 1, self.nodes[at].kids[1]);\n            while self.nodes[at].kids[0] != NONE {\n                (up, side, at) = (at, 0, self.nodes[at].kids[0]);\n            }\n            self.nodes[goal].key = self.nodes[at].key;\n        }\n        // Ostalo je najviše jedno dete, i ono dolazi na mesto obrisanog.\n        let [left, right] = self.nodes[at].kids;\n        self.hang(up, side, if left == NONE { right } else { left });\n        self.free.push(at);\n        true\n    }\n\n    /// Dete roditelja `up` na strani `side` postaje `at`.\n    fn hang(&mut self, up: u32, side: usize, at: u32) {\n        if up == NONE {\n            self.root = at;\n        } else {\n            self.nodes[up].kids[side] = at;\n        }\n    }\n\n    /// Nov čvor, na mestu nekog obrisanog ako takvo postoji.\n    fn place(&mut self, key: i32) -> u32 {\n        let node = Node {\n            key,\n            kids: [NONE; 2],\n        };\n        if let Some(at) = self.free.pop() {\n            self.nodes[at] = node;\n            return at;\n        }\n        self.nodes.0.push(node);\n        (self.nodes.0.len() - 1) as u32\n    }\n\n    /// Ključevi od najmanjeg do najvećeg. Bez rekurzije, jer stablo sme da\n    /// bude duboko koliko ima ključeva.\n    pub fn to_vec(&self) -> Vec<i32> {\n        let (mut keys, mut waiting) = (Vec::new(), Vec::new());\n        let mut at = self.root;\n        loop {\n            while at != NONE {\n                waiting.push(at);\n                at = self.nodes[at].kids[0];\n            }\n            let Some(next) = waiting.pop() else {\n                return keys;\n            };\n            keys.push(self.nodes[next].key);\n            at = self.nodes[next].kids[1];\n        }\n    }\n\n    /// Broj čvorova na najdužem putu od korena nadole.\n    pub fn height(&self) -> usize {\n        let (mut best, mut waiting) = (0, vec![(self.root, 1)]);\n        while let Some((at, depth)) = waiting.pop() {\n            if at != NONE {\n                best = best.max(depth);\n                let [left, right] = self.nodes[at].kids;\n                waiting.extend([(left, depth + 1), (right, depth + 1)]);\n            }\n        }\n        best\n    }\n}\n\nimpl Default for RebuiltTree {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n",
  "red_black": "use std::cmp::Ordering;\nuse std::ops::{Index, IndexMut};\n\n/// Čvor 0 ne nosi ključ, nego stoji umesto svakog deteta kog nema. Crn je.\nconst NONE: u32 = 0;\n\npub(crate) struct Node {\n    pub(crate) key: i32,\n    /// Levo su manji ključevi, desno veći.\n    pub(crate) kids: [u32; 2],\n    pub(crate) up: u32,\n    pub(crate) red: bool,\n}\n\n/// Čvorovi u jednom nizu. Redni broj od četiri bajta umesto osam drži čvor\n/// malim, a `nodes[at]` i dalje radi.\npub(crate) struct Nodes(pub(crate) Vec<Node>);\n\nimpl Index<u32> for Nodes {\n    type Output = Node;\n    fn index(&self, at: u32) -> &Node {\n        &self.0[at as usize]\n    }\n}\n\nimpl IndexMut<u32> for Nodes {\n    fn index_mut(&mut self, at: u32) -> &mut Node {\n        &mut self.0[at as usize]\n    }\n}\n\npub struct RedBlackTree {\n    pub(crate) nodes: Nodes,\n    pub(crate) root: u32,\n    /// Mesta obrisanih čvorova, za ponovnu upotrebu.\n    free: Vec<u32>,\n}\n\nimpl RedBlackTree {\n    pub fn new() -> Self {\n        let nobody = Node {\n            key: 0,\n            kids: [NONE; 2],\n            up: NONE,\n            red: false,\n        };\n        Self {\n            nodes: Nodes(vec![nobody]),\n            root: NONE,\n            free: Vec::new(),\n        }\n    }\n\n    pub fn contains(&self, key: i32) -> bool {\n        let mut at = self.root;\n        while at != NONE {\n            let node = &self.nodes[at];\n            at = match key.cmp(&node.key) {\n                Ordering::Equal => return true,\n                Ordering::Less => node.kids[0],\n                Ordering::Greater => node.kids[1],\n            };\n        }\n        false\n    }\n\n    /// Vraća `false` ako ključ već postoji.\n    pub fn insert(&mut self, key: i32) -> bool {\n        let (mut up, mut side, mut at) = (NONE, 0, self.root);\n        while at != NONE {\n            let next = match key.cmp(&self.nodes[at].key) {\n                Ordering::Equal => return false,\n                Ordering::Less => 0,\n                Ordering::Greater => 1,\n            };\n            (up, side, at) = (at, next, self.nodes[at].kids[next]);\n        }\n        // Crven list ne menja broj crnih ni na jednom putu.\n        let new = self.place(key);\n        self.hang(up, side, new);\n        self.fix_two_reds(new);\n        true\n    }\n\n    /// Čvor `at` je crven. Ako mu je i roditelj, popravlja naviše.\n    fn fix_two_reds(&mut self, mut at: u32) {\n        while self.nodes[self.nodes[at].up].red {\n            let mut up = self.nodes[at].up;\n            // Crven roditelj nije koren, pa ima svog roditelja.\n            let top = self.nodes[up].up;\n            let side = self.side(up);\n            let uncle = self.nodes[top].kids[1 - side];\n            if self.nodes[uncle].red {\n                // Crna boja vrha se spusti na oba deteta.\n                self.nodes[up].red = false;\n                self.nodes[uncle].red = false;\n                self.nodes[top].red = true;\n                at = top;\n                continue;\n            }\n            if self.side(at) != side {\n                // Unutrašnji unuk: prvo ga premesti na spoljnu stranu.\n                self.rotate(up, side);\n                up = at;\n            }\n            self.nodes[up].red = false;\n            self.nodes[top].red = true;\n            self.rotate(top, 1 - side);\n            break;\n        }\n        self.nodes[self.root].red = false;\n    }\n\n    /// Vraća `false` ako ključa nema.\n    pub fn remove(&mut self, key: i32) -> bool {\n        let mut at = self.root;\n        loop {\n            if at == NONE {\n                return false;\n            }\n            let node = &self.nodes[at];\n            if key == node.key {\n                break;\n            }\n            at = node.kids[usize::from(key > node.key)];\n        }\n        if !self.nodes[at].kids.contains(&NONE) {\n            // Dva deteta: na ovo mesto dolazi prvi veći ključ, a briše se\n            // njegov čvor. On nema levo dete.\n            let goal = at;\n            at = self.nodes[at].kids[1];\n            while self.nodes[at].kids[0] != NONE {\n                at = self.nodes[at].kids[0];\n            }\n            self.nodes[goal].key = self.nodes[at].key;\n        }\n        let [left, right] = self.nodes[at].kids;\n        let kid = if left == NONE { right } else { left };\n        let (up, side) = (self.nodes[at].up, self.side(at));\n        self.hang(up, side, kid);\n        if !self.nodes[at].red {\n            // Svi putevi kroz `kid` sada imaju jedan crni čvor manje.\n            self.fix_missing_black(kid);\n        }\n        self.free.push(at);\n        true\n    }\n\n    /// Putevima kroz `at` fali jedan crni čvor. `at` sme da bude i `NONE`.\n    fn fix_missing_black(&mut self, mut at: u32) {\n        while at != self.root && !self.nodes[at].red {\n            let up = self.nodes[at].up;\n            let side = self.side(at);\n            let mut other = self.nodes[up].kids[1 - side];\n            if self.nodes[other].red {\n                // Crven brat: posle rotacije je brat crn, a manjak isti.\n                self.nodes[other].red = false;\n                self.nodes[up].red = true;\n                self.rotate(up, side);\n                other = self.nodes[up].kids[1 - side];\n            }\n            let near = self.nodes[other].kids[side];\n            let far = self.nodes[other].kids[1 - side];\n            if !self.nodes[near].red && !self.nodes[far].red {\n                // Brat nema šta da da: i on pocrveni, a manjak ide gore.\n                self.nodes[other].red = true;\n                at = up;\n                continue;\n            }\n            if !self.nodes[far].red {\n                // Crven je samo bliži bratanac: premesti ga na dalju.\n                self.nodes[near].red = false;\n                self.nodes[other].red = true;\n                self.rotate(other, 1 - side);\n                other = near;\n            }\n            // Dalji bratanac postaje crn i nadoknađuje čvor koji je prešao.\n            let far = self.nodes[other].kids[1 - side];\n            self.nodes[other].red = self.nodes[up].red;\n            self.nodes[up].red = false;\n            self.nodes[far].red = false;\n            self.rotate(up, side);\n            return;\n        }\n        // Crven čvor samo postane crn, i manjka više nema.\n        self.nodes[at].red = false;\n    }\n\n    /// Čvor `low` silazi na stranu `side`, a dete sa druge strane se penje.\n    fn rotate(&mut self, low: u32, side: usize) {\n        let high = self.nodes[low].kids[1 - side];\n        let middle = self.nodes[high].kids[side];\n        let (up, place) = (self.nodes[low].up, self.side(low));\n        self.hang(low, 1 - side, middle);\n        self.hang(up, place, high);\n        self.hang(high, side, low);\n    }\n\n    /// Na kojoj je strani svog roditelja.\n    fn side(&self, at: u32) -> usize {\n        usize::from(self.nodes[self.nodes[at].up].kids[1] == at)\n    }\n\n    /// Dete roditelja `up` na strani `side` postaje `at`, i zna za njega.\n    fn hang(&mut self, up: u32, side: usize, at: u32) {\n        self.nodes[at].up = up;\n        if up == NONE {\n            self.root = at;\n        } else {\n            self.nodes[up].kids[side] = at;\n        }\n    }\n\n    /// Nov crven čvor, na mestu nekog obrisanog ako takvo postoji.\n    fn place(&mut self, key: i32) -> u32 {\n        let node = Node {\n            key,\n            kids: [NONE; 2],\n            up: NONE,\n            red: true,\n        };\n        if let Some(at) = self.free.pop() {\n            self.nodes[at] = node;\n            return at;\n        }\n        self.nodes.0.push(node);\n        (self.nodes.0.len() - 1) as u32\n    }\n\n    /// Ključevi od najmanjeg do najvećeg.\n    pub fn to_vec(&self) -> Vec<i32> {\n        let (mut keys, mut waiting) = (Vec::new(), Vec::new());\n        let mut at = self.root;\n        loop {\n            while at != NONE {\n                waiting.push(at);\n                at = self.nodes[at].kids[0];\n            }\n            let Some(next) = waiting.pop() else {\n                return keys;\n            };\n            keys.push(self.nodes[next].key);\n            at = self.nodes[next].kids[1];\n        }\n    }\n\n    /// Broj čvorova na najdužem putu od korena nadole.\n    pub fn height(&self) -> usize {\n        let (mut best, mut waiting) = (0, vec![(self.root, 1)]);\n        while let Some((at, depth)) = waiting.pop() {\n            if at != NONE {\n                best = best.max(depth);\n                let [left, right] = self.nodes[at].kids;\n                waiting.extend([(left, depth + 1), (right, depth + 1)]);\n            }\n        }\n        best\n    }\n}\n\nimpl Default for RedBlackTree {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n",
  "search_tree": "use std::cmp::Ordering;\nuse std::ops::{Index, IndexMut};\n\n/// Redni broj koji ne vodi nikud: deteta nema.\nconst NONE: u32 = u32::MAX;\n\nstruct Node {\n    key: i32,\n    /// Levo su manji ključevi, desno veći.\n    kids: [u32; 2],\n}\n\n/// Čvorovi u jednom nizu. Redni broj od četiri bajta umesto osam drži čvor\n/// malim, a `nodes[at]` i dalje radi.\nstruct Nodes(Vec<Node>);\n\nimpl Index<u32> for Nodes {\n    type Output = Node;\n    fn index(&self, at: u32) -> &Node {\n        &self.0[at as usize]\n    }\n}\n\nimpl IndexMut<u32> for Nodes {\n    fn index_mut(&mut self, at: u32) -> &mut Node {\n        &mut self.0[at as usize]\n    }\n}\n\npub struct SearchTree {\n    nodes: Nodes,\n    root: u32,\n    /// Mesta obrisanih čvorova, za ponovnu upotrebu.\n    free: Vec<u32>,\n}\n\nimpl SearchTree {\n    pub fn new() -> Self {\n        Self {\n            nodes: Nodes(Vec::new()),\n            root: NONE,\n            free: Vec::new(),\n        }\n    }\n\n    pub fn contains(&self, key: i32) -> bool {\n        let mut at = self.root;\n        while at != NONE {\n            let node = &self.nodes[at];\n            at = match key.cmp(&node.key) {\n                Ordering::Equal => return true,\n                Ordering::Less => node.kids[0],\n                Ordering::Greater => node.kids[1],\n            };\n        }\n        false\n    }\n\n    /// Vraća `false` ako ključ već postoji.\n    pub fn insert(&mut self, key: i32) -> bool {\n        let (mut up, mut side, mut at) = (NONE, 0, self.root);\n        while at != NONE {\n            let next = match key.cmp(&self.nodes[at].key) {\n                Ordering::Equal => return false,\n                Ordering::Less => 0,\n                Ordering::Greater => 1,\n            };\n            (up, side, at) = (at, next, self.nodes[at].kids[next]);\n        }\n        // Nov ključ je uvek list. Niko drugi se ne pomera.\n        let new = self.place(key);\n        self.hang(up, side, new);\n        true\n    }\n\n    /// Vraća `false` ako ključa nema.\n    pub fn remove(&mut self, key: i32) -> bool {\n        // Mesto na kome piše ko je trenutni čvor: roditelj i strana.\n        let (mut up, mut side, mut at) = (NONE, 0, self.root);\n        loop {\n            if at == NONE {\n                return false;\n            }\n            let next = match key.cmp(&self.nodes[at].key) {\n                Ordering::Equal => break,\n                Ordering::Less => 0,\n                Ordering::Greater => 1,\n            };\n            (up, side, at) = (at, next, self.nodes[at].kids[next]);\n        }\n        if !self.nodes[at].kids.contains(&NONE) {\n            // Dva deteta: na ovo mesto dolazi prvi veći ključ, a briše se\n            // njegov čvor. On nema levo dete.\n            let goal = at;\n            (up, side, at) = (at, 1, self.nodes[at].kids[1]);\n            while self.nodes[at].kids[0] != NONE {\n                (up, side, at) = (at, 0, self.nodes[at].kids[0]);\n            }\n            self.nodes[goal].key = self.nodes[at].key;\n        }\n        // Ostalo je najviše jedno dete, i ono dolazi na mesto obrisanog.\n        let [left, right] = self.nodes[at].kids;\n        self.hang(up, side, if left == NONE { right } else { left });\n        self.free.push(at);\n        true\n    }\n\n    /// Dete roditelja `up` na strani `side` postaje `at`.\n    fn hang(&mut self, up: u32, side: usize, at: u32) {\n        if up == NONE {\n            self.root = at;\n        } else {\n            self.nodes[up].kids[side] = at;\n        }\n    }\n\n    /// Nov čvor, na mestu nekog obrisanog ako takvo postoji.\n    fn place(&mut self, key: i32) -> u32 {\n        let node = Node {\n            key,\n            kids: [NONE; 2],\n        };\n        if let Some(at) = self.free.pop() {\n            self.nodes[at] = node;\n            return at;\n        }\n        self.nodes.0.push(node);\n        (self.nodes.0.len() - 1) as u32\n    }\n\n    /// Ključevi od najmanjeg do najvećeg. Bez rekurzije, jer stablo sme da\n    /// bude duboko koliko ima ključeva.\n    pub fn to_vec(&self) -> Vec<i32> {\n        let (mut keys, mut waiting) = (Vec::new(), Vec::new());\n        let mut at = self.root;\n        loop {\n            while at != NONE {\n                waiting.push(at);\n                at = self.nodes[at].kids[0];\n            }\n            let Some(next) = waiting.pop() else {\n                return keys;\n            };\n            keys.push(self.nodes[next].key);\n            at = self.nodes[next].kids[1];\n        }\n    }\n\n    /// Broj čvorova na najdužem putu od korena nadole.\n    pub fn height(&self) -> usize {\n        let (mut best, mut waiting) = (0, vec![(self.root, 1)]);\n        while let Some((at, depth)) = waiting.pop() {\n            if at != NONE {\n                best = best.max(depth);\n                let [left, right] = self.nodes[at].kids;\n                waiting.extend([(left, depth + 1), (right, depth + 1)]);\n            }\n        }\n        best\n    }\n}\n\nimpl Default for SearchTree {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n"
 },
 "bench": {
  "uzlazno": [
   {
    "n": 100,
    "search_tree": 137.7,
    "rebuilt": 140.3,
    "red_black": 44.6,
    "b_tree": 22,
    "std": 28.7
   },
   {
    "n": 1000,
    "search_tree": 1225.2,
    "rebuilt": 617.5,
    "red_black": 68.1,
    "b_tree": 48.5,
    "std": 52.3
   },
   {
    "n": 10000,
    "search_tree": 12203.9,
    "rebuilt": 4206.6,
    "red_black": 81.5,
    "b_tree": 60.9,
    "std": 62.8
   },
   {
    "n": 100000,
    "search_tree": null,
    "rebuilt": null,
    "red_black": 121.9,
    "b_tree": 63.7,
    "std": 72.5
   },
   {
    "n": 1000000,
    "search_tree": null,
    "rebuilt": null,
    "red_black": 190.5,
    "b_tree": 78.4,
    "std": 83.5
   }
  ],
  "dodavanje": [
   {
    "n": 100,
    "search_tree": 48.5,
    "rebuilt": 52.4,
    "red_black": 62.5,
    "b_tree": 36.8,
    "std": 42.7
   },
   {
    "n": 1000,
    "search_tree": 68.3,
    "rebuilt": 72.5,
    "red_black": 88.3,
    "b_tree": 53.4,
    "std": 58.7
   },
   {
    "n": 10000,
    "search_tree": 96.4,
    "rebuilt": 97.7,
    "red_black": 117,
    "b_tree": 64.6,
    "std": 71.5
   },
   {
    "n": 100000,
    "search_tree": 149.2,
    "rebuilt": 147.9,
    "red_black": 173.9,
    "b_tree": 94.5,
    "std": 96.1
   },
   {
    "n": 1000000,
    "search_tree": 252,
    "rebuilt": 232.6,
    "red_black": 315.3,
    "b_tree": 128.9,
    "std": 141.5
   }
  ],
  "trazenje": [
   {
    "n": 100,
    "search_tree": 41.3,
    "rebuilt": 41,
    "red_black": 39.4,
    "b_tree": 21.9,
    "std": 29
   },
   {
    "n": 1000,
    "search_tree": 63,
    "rebuilt": 63.5,
    "red_black": 70.9,
    "b_tree": 42.9,
    "std": 52.5
   },
   {
    "n": 10000,
    "search_tree": 110.8,
    "rebuilt": 114.9,
    "red_black": 106.8,
    "b_tree": 61.8,
    "std": 70.6
   },
   {
    "n": 100000,
    "search_tree": 196.3,
    "rebuilt": 166.2,
    "red_black": 192.4,
    "b_tree": 99.2,
    "std": 106.2
   },
   {
    "n": 1000000,
    "search_tree": 357.8,
    "rebuilt": 239.1,
    "red_black": 470.3,
    "b_tree": 157.6,
    "std": 172.5
   }
  ],
  "smena": [
   {
    "n": 100,
    "search_tree": 55.6,
    "rebuilt": 55.3,
    "red_black": 67.7,
    "b_tree": null,
    "std": 47.5
   },
   {
    "n": 1000,
    "search_tree": 167.6,
    "rebuilt": 85.6,
    "red_black": 92.3,
    "b_tree": null,
    "std": 79.7
   },
   {
    "n": 10000,
    "search_tree": 119.2,
    "rebuilt": 121.3,
    "red_black": 129.6,
    "b_tree": null,
    "std": 99.3
   },
   {
    "n": 100000,
    "search_tree": 204.5,
    "rebuilt": 195.9,
    "red_black": 225.9,
    "b_tree": null,
    "std": 137.4
   },
   {
    "n": 1000000,
    "search_tree": 367.1,
    "rebuilt": 281.2,
    "red_black": 470.8,
    "b_tree": null,
    "std": 205.3
   }
  ]
 },
 "concepts": []
};
