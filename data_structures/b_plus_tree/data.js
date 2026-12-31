// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "b_plus_tree": "/// Čvor iznad listova: samo putokazi, bez ijednog zapisa.\nstruct Inner<const M: usize> {\n    len: usize,\n    /// Dete `i` ima ključeve od `keys[i - 1]` do ispod `keys[i]`.\n    keys: [u32; M],\n    kids: [u32; M],\n}\n\n/// List: do `M` zapisa po redu, i broj sledećeg lista.\nstruct Leaf<const M: usize> {\n    len: usize,\n    keys: [u32; M],\n    values: [u64; M],\n    next: u32,\n}\n\n/// Iza poslednjeg lista nema nikoga.\nconst END: u32 = u32::MAX;\n\nimpl<const M: usize> Inner<M> {\n    /// Broj putokaza koji nisu veći od ključa, dakle redni broj deteta.\n    fn slot(&self, key: u32) -> usize {\n        self.keys[..self.len].iter().filter(|&&k| k <= key).count()\n    }\n}\n\nimpl<const M: usize> Leaf<M> {\n    /// Mesto prvog zapisa čiji ključ nije manji od traženog.\n    fn slot(&self, key: u32) -> usize {\n        self.keys[..self.len].iter().filter(|&&k| k < key).count()\n    }\n\n    fn has(&self, slot: usize, key: u32) -> bool {\n        slot < self.len && self.keys[slot] == key\n    }\n}\n\npub struct BPlusTree<const M: usize> {\n    inner: Vec<Inner<M>>,\n    leaves: Vec<Leaf<M>>,\n    root: u32,\n    /// Broj nivoa putokaza. Kad je nula, koren je list.\n    height: u32,\n}\n\nimpl<const M: usize> BPlusTree<M> {\n    pub fn new() -> Self {\n        const { assert!(M >= 4 && M & 1 == 0) };\n        let first = Leaf {\n            len: 0,\n            keys: [0; M],\n            values: [0; M],\n            next: END,\n        };\n        BPlusTree {\n            inner: Vec::new(),\n            leaves: vec![first],\n            root: 0,\n            height: 0,\n        }\n    }\n\n    /// List u kom bi ključ morao da bude.\n    fn leaf_of(&self, key: u32) -> u32 {\n        let mut at = self.root;\n        // Uvek isti broj koraka: ranije nema šta da se nađe.\n        for _ in 0..self.height {\n            let node = &self.inner[at as usize];\n            at = node.kids[node.slot(key)];\n        }\n        at\n    }\n\n    pub fn get(&self, key: u32) -> Option<u64> {\n        let leaf = &self.leaves[self.leaf_of(key) as usize];\n        let slot = leaf.slot(key);\n        leaf.has(slot, key).then(|| leaf.values[slot])\n    }\n\n    /// `level` je broj nivoa putokaza ispod čvora; nula znači list.\n    fn full(&self, at: u32, level: u32) -> bool {\n        match level {\n            0 => self.leaves[at as usize].len == M,\n            _ => self.inner[at as usize].len == M - 1,\n        }\n    }\n\n    /// Vraća staru vrednost, ako je ključ već postojao.\n    pub fn insert(&mut self, key: u32, value: u64) -> Option<u64> {\n        if self.full(self.root, self.height) {\n            // Nov koren iznad starog, kao i u B-stablu.\n            let mut kids = [0; M];\n            kids[0] = self.root;\n            let (len, keys) = (0, [0; M]);\n            self.inner.push(Inner { len, keys, kids });\n            self.root = (self.inner.len() - 1) as u32;\n            self.split(self.root, 0, self.height);\n            self.height += 1;\n        }\n        let mut at = self.root;\n        for level in (0..self.height).rev() {\n            let mut slot = self.inner[at as usize].slot(key);\n            if self.full(self.inner[at as usize].kids[slot], level) {\n                self.split(at, slot, level);\n                // Stigao je nov putokaz, pa se strana bira ponovo.\n                slot = self.inner[at as usize].slot(key);\n            }\n            at = self.inner[at as usize].kids[slot];\n        }\n        let leaf = &mut self.leaves[at as usize];\n        let slot = leaf.slot(key);\n        if leaf.has(slot, key) {\n            let old = &mut leaf.values[slot];\n            return Some(std::mem::replace(old, value));\n        }\n        leaf.keys.copy_within(slot..leaf.len, slot + 1);\n        leaf.values.copy_within(slot..leaf.len, slot + 1);\n        leaf.keys[slot] = key;\n        leaf.values[slot] = value;\n        leaf.len += 1;\n        None\n    }\n\n    /// Puno dete na mestu `slot` postaje dva, a roditelj dobija putokaz.\n    fn split(&mut self, parent: u32, slot: usize, level: u32) {\n        let kid = self.inner[parent as usize].kids[slot];\n        let (up, right) = match level {\n            0 => self.split_leaf(kid),\n            _ => self.split_inner(kid),\n        };\n        let node = &mut self.inner[parent as usize];\n        node.keys.copy_within(slot..node.len, slot + 1);\n        node.kids.copy_within(slot + 1..=node.len, slot + 2);\n        node.keys[slot] = up;\n        node.kids[slot + 1] = right;\n        node.len += 1;\n    }\n\n    /// Ključ koji ide gore se prepisuje: zapis ostaje u desnom listu.\n    fn split_leaf(&mut self, at: u32) -> (u32, u32) {\n        let (half, new) = (M / 2, self.leaves.len() as u32);\n        let left = &mut self.leaves[at as usize];\n        let (mut keys, mut values) = ([0; M], [0; M]);\n        keys[..half].copy_from_slice(&left.keys[half..]);\n        values[..half].copy_from_slice(&left.values[half..]);\n        left.len = half;\n        // Nov list se umetne u niz listova, odmah iza levog.\n        let next = std::mem::replace(&mut left.next, new);\n        self.leaves.push(Leaf {\n            len: half,\n            keys,\n            values,\n            next,\n        });\n        (keys[0], new)\n    }\n\n    /// Ovde se srednji ključ premešta: putokaz ne treba na dva mesta.\n    fn split_inner(&mut self, at: u32) -> (u32, u32) {\n        let (half, new) = (M / 2, self.inner.len() as u32);\n        let left = &mut self.inner[at as usize];\n        let (mut keys, mut kids) = ([0; M], [0; M]);\n        keys[..half - 1].copy_from_slice(&left.keys[half..M - 1]);\n        kids[..half].copy_from_slice(&left.kids[half..]);\n        left.len = half - 1;\n        let up = left.keys[half - 1];\n        let len = half - 1;\n        self.inner.push(Inner { len, keys, kids });\n        (up, new)\n    }\n\n    /// Briše samo u listu. Listovi se ne spajaju, pa neki ostane i prazan.\n    pub fn remove(&mut self, key: u32) -> Option<u64> {\n        let at = self.leaf_of(key);\n        let leaf = &mut self.leaves[at as usize];\n        let slot = leaf.slot(key);\n        if !leaf.has(slot, key) {\n            return None;\n        }\n        let old = leaf.values[slot];\n        leaf.keys.copy_within(slot + 1..leaf.len, slot);\n        leaf.values.copy_within(slot + 1..leaf.len, slot);\n        leaf.len -= 1;\n        Some(old)\n    }\n\n    /// Svi zapisi sa ključem od `from` do `to`, uključujući oba.\n    pub fn range(&self, from: u32, to: u32) -> Range<'_, M> {\n        // Kroz stablo se prolazi jednom, samo do prvog lista.\n        let leaf = &self.leaves[self.leaf_of(from) as usize];\n        Range {\n            leaves: &self.leaves,\n            leaf,\n            slot: leaf.slot(from),\n            to,\n        }\n    }\n\n    /// Ključevi po nivoima, listovi poslednji; za proveru oblika.\n    pub fn levels(&self) -> Vec<Vec<&[u32]>> {\n        let (mut levels, mut row) = (Vec::new(), vec![self.root]);\n        for _ in 0..self.height {\n            let find = |&at: &u32| &self.inner[at as usize];\n            let nodes: Vec<_> = row.iter().map(find).collect();\n            levels.push(nodes.iter().map(|n| &n.keys[..n.len]).collect());\n            let kids = nodes.iter().flat_map(|n| &n.kids[..=n.len]);\n            row = kids.copied().collect();\n        }\n        let leaves = row.iter().map(|&at| &self.leaves[at as usize]);\n        levels.push(leaves.map(|leaf| &leaf.keys[..leaf.len]).collect());\n        levels\n    }\n}\n\n/// Mesto u obilasku su samo dva podatka: koji list, i koji zapis u njemu.\npub struct Range<'a, const M: usize> {\n    leaves: &'a [Leaf<M>],\n    leaf: &'a Leaf<M>,\n    slot: usize,\n    to: u32,\n}\n\nimpl<const M: usize> Iterator for Range<'_, M> {\n    type Item = (u32, u64);\n\n    fn next(&mut self) -> Option<(u32, u64)> {\n        while self.slot == self.leaf.len {\n            // List je potrošen. Sledeći se zna bez povratka naviše.\n            self.leaf = self.leaves.get(self.leaf.next as usize)?;\n            self.slot = 0;\n        }\n        let key = self.leaf.keys[self.slot];\n        if key > self.to {\n            return None;\n        }\n        let value = self.leaf.values[self.slot];\n        self.slot += 1;\n        Some((key, value))\n    }\n}\n\nimpl<const M: usize> Default for BPlusTree<M> {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n",
  "b_tree": "/// Čvor sa najviše `M` dece i `M - 1` zapisa. `M` je paran, bar 4.\nstruct Node<const M: usize> {\n    len: usize,\n    leaf: bool,\n    keys: [u32; M],\n    /// Vrednosti su u svakom čvoru, i u onima iznad listova.\n    values: [u64; M],\n    kids: [u32; M],\n}\n\nimpl<const M: usize> Node<M> {\n    fn new(leaf: bool) -> Self {\n        Node {\n            len: 0,\n            leaf,\n            keys: [0; M],\n            values: [0; M],\n            kids: [0; M],\n        }\n    }\n\n    /// Koliko ključeva je manje; to je i redni broj deteta za silazak.\n    fn slot(&self, key: u32) -> usize {\n        self.keys[..self.len].iter().filter(|&&k| k < key).count()\n    }\n\n    fn has(&self, slot: usize, key: u32) -> bool {\n        slot < self.len && self.keys[slot] == key\n    }\n\n    fn put(&mut self, slot: usize, key: u32, value: u64) {\n        self.keys.copy_within(slot..self.len, slot + 1);\n        self.values.copy_within(slot..self.len, slot + 1);\n        self.keys[slot] = key;\n        self.values[slot] = value;\n        self.len += 1;\n    }\n}\n\npub struct BTree<const M: usize> {\n    nodes: Vec<Node<M>>,\n    root: u32,\n}\n\nimpl<const M: usize> BTree<M> {\n    pub fn new() -> Self {\n        const { assert!(M >= 4 && M & 1 == 0) };\n        BTree {\n            nodes: vec![Node::new(true)],\n            root: 0,\n        }\n    }\n\n    pub fn get(&self, key: u32) -> Option<u64> {\n        let mut node = &self.nodes[self.root as usize];\n        loop {\n            let slot = node.slot(key);\n            if node.has(slot, key) {\n                // Zapis može da se nađe i pre lista.\n                return Some(node.values[slot]);\n            }\n            if node.leaf {\n                return None;\n            }\n            node = &self.nodes[node.kids[slot] as usize];\n        }\n    }\n\n    fn full(&self, at: u32) -> bool {\n        self.nodes[at as usize].len == M - 1\n    }\n\n    /// Vraća staru vrednost, ako je ključ već postojao.\n    pub fn insert(&mut self, key: u32, value: u64) -> Option<u64> {\n        if self.full(self.root) {\n            let mut root = Node::new(false);\n            root.kids[0] = self.root;\n            self.nodes.push(root);\n            self.root = (self.nodes.len() - 1) as u32;\n            self.split(self.root, 0);\n        }\n        let mut at = self.root;\n        loop {\n            let node = &mut self.nodes[at as usize];\n            let slot = node.slot(key);\n            if node.has(slot, key) {\n                let old = &mut node.values[slot];\n                return Some(std::mem::replace(old, value));\n            }\n            if node.leaf {\n                node.put(slot, key, value);\n                return None;\n            }\n            let kid = node.kids[slot];\n            if self.full(kid) {\n                // Isti čvor se gleda ponovo: sada ima jedan zapis više.\n                self.split(at, slot);\n            } else {\n                at = kid;\n            }\n        }\n    }\n\n    /// Puno dete se deli, a srednji zapis, ceo, prelazi u roditelja.\n    fn split(&mut self, parent: u32, slot: usize) {\n        let right = self.nodes.len() as u32;\n        let left = self.nodes[parent as usize].kids[slot] as usize;\n        let (half, left) = (M / 2, &mut self.nodes[left]);\n        let mut node = Node::new(left.leaf);\n        let rest = half..M - 1;\n        node.keys[..half - 1].copy_from_slice(&left.keys[rest.clone()]);\n        node.values[..half - 1].copy_from_slice(&left.values[rest]);\n        node.kids[..half].copy_from_slice(&left.kids[half..]);\n        node.len = half - 1;\n        left.len = half - 1;\n        let (key, value) = (left.keys[half - 1], left.values[half - 1]);\n        self.nodes.push(node);\n        let parent = &mut self.nodes[parent as usize];\n        parent.kids.copy_within(slot + 1..=parent.len, slot + 2);\n        parent.kids[slot + 1] = right;\n        parent.put(slot, key, value);\n    }\n\n    /// Svi zapisi sa ključem od `from` do `to`, uključujući oba.\n    pub fn range(&self, from: u32, to: u32) -> Range<'_, M> {\n        let (mut path, mut at) = (Vec::new(), self.root);\n        loop {\n            let node = &self.nodes[at as usize];\n            let slot = node.slot(from);\n            // Pamti se svaki čvor na putu, jer se kroz njega vraća.\n            path.push((at, slot));\n            if node.leaf || node.has(slot, from) {\n                return Range {\n                    tree: self,\n                    path,\n                    to,\n                };\n            }\n            at = node.kids[slot];\n        }\n    }\n}\n\n/// Obilazak po redu: ceo put od korena, i dokle se stiglo u svakom čvoru.\npub struct Range<'a, const M: usize> {\n    tree: &'a BTree<M>,\n    path: Vec<(u32, usize)>,\n    to: u32,\n}\n\nimpl<const M: usize> Iterator for Range<'_, M> {\n    type Item = (u32, u64);\n\n    fn next(&mut self) -> Option<(u32, u64)> {\n        loop {\n            let (at, slot) = self.path.last_mut()?;\n            let node = &self.tree.nodes[*at as usize];\n            if *slot == node.len {\n                // Čvor je potrošen, a ko je sledeći zna samo roditelj.\n                self.path.pop();\n                continue;\n            }\n            let item = (node.keys[*slot], node.values[*slot]);\n            if item.0 > self.to {\n                return None;\n            }\n            *slot += 1;\n            if !node.leaf {\n                // Sledeći po redu je na dnu, skroz levo ispod deteta.\n                let mut kid = node.kids[*slot];\n                self.path.push((kid, 0));\n                while !self.tree.nodes[kid as usize].leaf {\n                    kid = self.tree.nodes[kid as usize].kids[0];\n                    self.path.push((kid, 0));\n                }\n            }\n            return Some(item);\n        }\n    }\n}\n\nimpl<const M: usize> Default for BTree<M> {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n",
  "sorted_vec": "#[derive(Default)]\npub struct SortedVec {\n    keys: Vec<u32>,\n    values: Vec<u64>,\n}\n\nimpl SortedVec {\n    pub fn get(&self, key: u32) -> Option<u64> {\n        let at = self.keys.binary_search(&key).ok()?;\n        Some(self.values[at])\n    }\n\n    /// Vraća staru vrednost, ako je ključ već postojao.\n    pub fn insert(&mut self, key: u32, value: u64) -> Option<u64> {\n        match self.keys.binary_search(&key) {\n            Ok(at) => Some(std::mem::replace(&mut self.values[at], value)),\n            Err(at) => {\n                // Sve iza tog mesta se pomera, i to u oba niza.\n                self.keys.insert(at, key);\n                self.values.insert(at, value);\n                None\n            }\n        }\n    }\n\n    /// Zapisi sa ključem od `from` do `to`, uključujući oba: isečak\n    /// ključeva i isečak njihovih vrednosti.\n    pub fn range(&self, from: u32, to: u32) -> (&[u32], &[u64]) {\n        // Dve granice, a između njih nema više šta da se traži.\n        let start = self.keys.partition_point(|&key| key < from);\n        let len = self.keys[start..].partition_point(|&key| key <= to);\n        let inside = start..start + len;\n        (&self.keys[inside.clone()], &self.values[inside])\n    }\n}\n"
 },
 "bench": {
  "opseg": [
   {
    "n": 1000,
    "sorted": 98.12,
    "b_tree": 515.45,
    "b_plus": 213.6,
    "std": 759.23,
    "w8": 227.5,
    "w16": 223.05,
    "w128": 215.98
   },
   {
    "n": 10000,
    "sorted": 138.09,
    "b_tree": 557.1,
    "b_plus": 239.56,
    "std": 813.78,
    "w8": 351.83,
    "w16": 278.84,
    "w128": 254.97
   },
   {
    "n": 100000,
    "sorted": 280.39,
    "b_tree": 625.89,
    "b_plus": 295.44,
    "std": 889.92,
    "w8": 521.31,
    "w16": 378.4,
    "w128": 281.83
   },
   {
    "n": 1000000,
    "sorted": 494.57,
    "b_tree": 1052.16,
    "b_plus": 616.27,
    "std": 1790.7,
    "w8": 1235.77,
    "w16": 849.61,
    "w128": 474.21
   }
  ],
  "ceo": [
   {
    "n": 1000,
    "sorted": 0.23,
    "b_tree": 4.74,
    "b_plus": 1.37,
    "std": 6.64,
    "w8": 1.35,
    "w16": 1.33,
    "w128": 1.41
   },
   {
    "n": 10000,
    "sorted": 0.2,
    "b_tree": 4.42,
    "b_plus": 1.63,
    "std": 6.65,
    "w8": 2.43,
    "w16": 1.9,
    "w128": 1.39
   },
   {
    "n": 100000,
    "sorted": 0.29,
    "b_tree": 4.67,
    "b_plus": 1.84,
    "std": 6.7,
    "w8": 3.95,
    "w16": 2.44,
    "w128": 1.43
   },
   {
    "n": 1000000,
    "sorted": 0.31,
    "b_tree": 8.68,
    "b_plus": 5.03,
    "std": 15.53,
    "w8": 10.73,
    "w16": 7.22,
    "w128": 2.9
   }
  ],
  "jedan": [
   {
    "n": 1000,
    "sorted": 29.98,
    "b_tree": 48.15,
    "b_plus": 50.55,
    "std": 56.64,
    "w8": 48.7,
    "w16": 47.27,
    "w128": 72.99
   },
   {
    "n": 10000,
    "sorted": 45.94,
    "b_tree": 64.79,
    "b_plus": 64.48,
    "std": 79.54,
    "w8": 69.23,
    "w16": 67.71,
    "w128": 107.85
   },
   {
    "n": 100000,
    "sorted": 82.55,
    "b_tree": 98.69,
    "b_plus": 92.8,
    "std": 118.32,
    "w8": 109.33,
    "w16": 96.17,
    "w128": 123.2
   },
   {
    "n": 1000000,
    "sorted": 145.83,
    "b_tree": 182.86,
    "b_plus": 172.21,
    "std": 237.98,
    "w8": 199.87,
    "w16": 178.18,
    "w128": 208.69
   }
  ],
  "dodavanje": [
   {
    "n": 1000,
    "sorted": 139.24,
    "b_tree": 55.86,
    "b_plus": 56.44,
    "std": 74.48,
    "w8": 60.19,
    "w16": 56.83,
    "w128": 96.63
   },
   {
    "n": 10000,
    "sorted": 1137.5,
    "b_tree": 99.68,
    "b_plus": 90.17,
    "std": 101.97,
    "w8": 99.17,
    "w16": 91.38,
    "w128": 131.18
   },
   {
    "n": 100000,
    "sorted": 15340.08,
    "b_tree": 158.36,
    "b_plus": 131.97,
    "std": 143.78,
    "w8": 155.92,
    "w16": 137.78,
    "w128": 182.53
   },
   {
    "n": 1000000,
    "sorted": null,
    "b_tree": 214.08,
    "b_plus": 183.82,
    "std": 263.89,
    "w8": 221.36,
    "w16": 195.18,
    "w128": 238.53
   }
  ],
  "memorija": [
   {
    "n": 1000,
    "sorted": 12.29,
    "b_tree": 33.79,
    "b_plus": 26.66,
    "std": 21.22,
    "w8": 33.28,
    "w16": 28.8,
    "w128": 25.86
   },
   {
    "n": 10000,
    "sorted": 19.66,
    "b_tree": 27.03,
    "b_plus": 21.32,
    "std": 20.89,
    "w8": 26.62,
    "w16": 23.04,
    "w128": 19.97
   },
   {
    "n": 100000,
    "sorted": 15.73,
    "b_tree": 43.25,
    "b_plus": 33.44,
    "std": 20.77,
    "w8": 42.6,
    "w16": 35.47,
    "w128": 32.12
   },
   {
    "n": 1000000,
    "sorted": 12.58,
    "b_tree": 34.6,
    "b_plus": 27.3,
    "std": 20.7,
    "w8": 34.08,
    "w16": 29.49,
    "w128": 25.69
   }
  ]
 },
 "concepts": []
};
