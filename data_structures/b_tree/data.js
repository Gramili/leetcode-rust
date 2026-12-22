// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "b_tree": "/// Čvor sa najviše `M` dece i `M - 1` ključeva. `M` je paran, bar 4.\nstruct Node<const M: usize> {\n    /// Popunjeno je samo prvih `len` ključeva.\n    len: usize,\n    leaf: bool,\n    /// Ključevi su jedan do drugog, pa jedno čitanje memorije donese više.\n    keys: [i32; M],\n    /// Dete `i` ima ključeve između `keys[i - 1]` i `keys[i]`.\n    kids: [u32; M],\n}\n\nimpl<const M: usize> Node<M> {\n    fn new(leaf: bool) -> Self {\n        Node {\n            len: 0,\n            leaf,\n            keys: [0; M],\n            kids: [0; M],\n        }\n    }\n\n    /// Mesto prvog ključa koji nije manji od traženog; to je i redni broj\n    /// deteta u koje se silazi.\n    fn slot(&self, key: i32) -> usize {\n        // Prebroje se svi, bez prekida: nema grananja koje procesor pogađa.\n        self.keys[..self.len].iter().filter(|&&k| k < key).count()\n    }\n\n    fn has(&self, slot: usize, key: i32) -> bool {\n        slot < self.len && self.keys[slot] == key\n    }\n\n    /// Upis ključa; pomera se najviše `M - 2` suseda iz istog čvora.\n    fn put(&mut self, slot: usize, key: i32) {\n        self.keys.copy_within(slot..self.len, slot + 1);\n        self.keys[slot] = key;\n        self.len += 1;\n    }\n}\n\npub struct BTree<const M: usize> {\n    nodes: Vec<Node<M>>,\n    root: u32,\n}\n\nimpl<const M: usize> BTree<M> {\n    pub fn new() -> Self {\n        const { assert!(M >= 4 && M & 1 == 0) };\n        BTree {\n            nodes: vec![Node::new(true)],\n            root: 0,\n        }\n    }\n\n    fn full(&self, at: u32) -> bool {\n        self.nodes[at as usize].len == M - 1\n    }\n\n    pub fn contains(&self, key: i32) -> bool {\n        let mut node = &self.nodes[self.root as usize];\n        loop {\n            let slot = node.slot(key);\n            if node.has(slot, key) {\n                return true;\n            }\n            if node.leaf {\n                return false;\n            }\n            node = &self.nodes[node.kids[slot] as usize];\n        }\n    }\n\n    /// Vraća `false` ako ključ već postoji.\n    pub fn insert(&mut self, key: i32) -> bool {\n        if self.full(self.root) {\n            // Jedino mesto na kom stablo postaje više: novi koren, iznad\n            // starog. Zato su svi listovi uvek na istoj dubini.\n            let mut root = Node::new(false);\n            root.kids[0] = self.root;\n            self.nodes.push(root);\n            self.root = (self.nodes.len() - 1) as u32;\n            self.split(self.root, 0);\n        }\n        let mut at = self.root;\n        loop {\n            let node = &mut self.nodes[at as usize];\n            let mut slot = node.slot(key);\n            if node.has(slot, key) {\n                return false;\n            }\n            if node.leaf {\n                // U listu sigurno ima mesta, jer se pun ne preskače.\n                node.put(slot, key);\n                return true;\n            }\n            let kid = node.kids[slot];\n            if self.full(kid) {\n                // Deli se pre silaska, pa povratak naviše nikad ne treba.\n                self.split(at, slot);\n                let up = self.nodes[at as usize].keys[slot];\n                if key == up {\n                    return false;\n                }\n                // Srednji ključ je sada ovde, i on bira jednu od polovina.\n                slot += usize::from(key > up);\n            }\n            at = self.nodes[at as usize].kids[slot];\n        }\n    }\n\n    /// Puno dete na mestu `slot` postaje dva čvora sa po `M / 2 - 1`\n    /// ključeva, a srednji ključ prelazi u roditelja.\n    fn split(&mut self, parent: u32, slot: usize) {\n        let right = self.nodes.len() as u32;\n        let left = self.nodes[parent as usize].kids[slot] as usize;\n        let (half, left) = (M / 2, &mut self.nodes[left]);\n        let mut node = Node::new(left.leaf);\n        node.keys[..half - 1].copy_from_slice(&left.keys[half..M - 1]);\n        node.kids[..half].copy_from_slice(&left.kids[half..]);\n        node.len = half - 1;\n        left.len = half - 1;\n        let up = left.keys[half - 1];\n        self.nodes.push(node);\n        // Roditelj nije pun: to je provereno pre nego što se u njega ušlo.\n        let parent = &mut self.nodes[parent as usize];\n        parent.kids.copy_within(slot + 1..=parent.len, slot + 2);\n        parent.kids[slot + 1] = right;\n        parent.put(slot, up);\n    }\n\n    /// Ključevi od najmanjeg do najvećeg.\n    pub fn to_vec(&self) -> Vec<i32> {\n        // Rekurzija je ovde bezbedna: dubina je visina, a ona je mala.\n        fn walk<const M: usize>(\n            tree: &BTree<M>,\n            at: u32,\n            // Spisak se dopunjava usput.\n            keys: &mut Vec<i32>,\n        ) {\n            let node = &tree.nodes[at as usize];\n            for i in 0..=node.len {\n                if !node.leaf {\n                    walk(tree, node.kids[i], keys);\n                }\n                if i < node.len {\n                    keys.push(node.keys[i]);\n                }\n            }\n        }\n        let mut keys = Vec::new();\n        walk(self, self.root, &mut keys);\n        keys\n    }\n\n    /// Ključevi po nivoima, svaki čvor za sebe; za crtež i proveru oblika.\n    pub fn levels(&self) -> Vec<Vec<&[i32]>> {\n        let (mut levels, mut row) = (Vec::new(), vec![self.root]);\n        while !row.is_empty() {\n            let find = |&at: &u32| &self.nodes[at as usize];\n            let nodes: Vec<_> = row.iter().map(find).collect();\n            levels.push(nodes.iter().map(|n| &n.keys[..n.len]).collect());\n            let inner = nodes.iter().filter(|n| !n.leaf);\n            row = inner.flat_map(|n| n.kids[..=n.len].to_vec()).collect();\n        }\n        levels\n    }\n}\n\nimpl<const M: usize> Default for BTree<M> {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n",
  "search_tree": "use std::cmp::Ordering;\n\n/// Redni broj koji ne vodi nikud: deteta nema.\nconst NONE: u32 = u32::MAX;\n\nstruct Node {\n    key: i32,\n    /// Levo su manji ključevi, desno veći.\n    kids: [u32; 2],\n}\n\n/// Koren je uvek čvor 0: prvi ključ ostaje na vrhu zauvek.\n#[derive(Default)]\npub struct SearchTree {\n    nodes: Vec<Node>,\n}\n\nimpl SearchTree {\n    pub fn new() -> Self {\n        Self::default()\n    }\n\n    pub fn contains(&self, key: i32) -> bool {\n        let mut at = if self.nodes.is_empty() { NONE } else { 0 };\n        while at != NONE {\n            let node = &self.nodes[at as usize];\n            // Jedno poređenje bira stranu, i druga se više ne gleda.\n            at = match key.cmp(&node.key) {\n                Ordering::Equal => return true,\n                Ordering::Less => node.kids[0],\n                Ordering::Greater => node.kids[1],\n            };\n        }\n        false\n    }\n\n    /// Vraća `false` ako ključ već postoji.\n    pub fn insert(&mut self, key: i32) -> bool {\n        let new = self.nodes.len() as u32;\n        let mut at = 0;\n        // Isti put kao u pretrazi, do praznog mesta.\n        while let Some(node) = self.nodes.get_mut(at as usize) {\n            let side = match key.cmp(&node.key) {\n                Ordering::Equal => return false,\n                Ordering::Less => 0,\n                Ordering::Greater => 1,\n            };\n            at = node.kids[side];\n            if at == NONE {\n                // Novi čvor je uvek list. Niko drugi se ne pomera, pa oblik\n                // stabla zavisi samo od redosleda dodavanja.\n                node.kids[side] = new;\n                break;\n            }\n        }\n        self.nodes.push(Node {\n            key,\n            kids: [NONE; 2],\n        });\n        true\n    }\n\n    /// Ključevi od najmanjeg do najvećeg. Bez rekurzije: u lošem redosledu\n    /// stablo je duboko koliko ima ključeva, pa bi se stack prepunio.\n    pub fn to_vec(&self) -> Vec<i32> {\n        let mut keys = Vec::with_capacity(self.nodes.len());\n        let mut waiting = Vec::new();\n        let mut at = if self.nodes.is_empty() { NONE } else { 0 };\n        loop {\n            while at != NONE {\n                waiting.push(at);\n                at = self.nodes[at as usize].kids[0];\n            }\n            let Some(next) = waiting.pop() else {\n                return keys;\n            };\n            keys.push(self.nodes[next as usize].key);\n            at = self.nodes[next as usize].kids[1];\n        }\n    }\n\n    /// Broj čvorova na najdužem putu od korena nadole.\n    pub fn height(&self) -> usize {\n        // Dete je uvek dodato posle roditelja, pa je jedan prolaz dovoljan.\n        let mut depth = vec![1; self.nodes.len()];\n        for (at, node) in self.nodes.iter().enumerate() {\n            for kid in node.kids.into_iter().filter(|&kid| kid != NONE) {\n                depth[kid as usize] = depth[at] + 1;\n            }\n        }\n        depth.into_iter().max().unwrap_or(0)\n    }\n}\n",
  "sorted_vec": "#[derive(Default)]\npub struct SortedVec {\n    keys: Vec<i32>,\n}\n\nimpl SortedVec {\n    pub fn new() -> Self {\n        Self::default()\n    }\n\n    pub fn contains(&self, key: i32) -> bool {\n        // Svaki korak odbaci polovinu onoga što je ostalo.\n        self.keys.binary_search(&key).is_ok()\n    }\n\n    /// Vraća `false` ako ključ već postoji.\n    pub fn insert(&mut self, key: i32) -> bool {\n        match self.keys.binary_search(&key) {\n            Ok(_) => false,\n            // `Err` nosi mesto na koje ključ treba da dođe.\n            Err(at) => {\n                // Svi veći ključevi se pomeraju za jedno mesto udesno.\n                self.keys.insert(at, key);\n                true\n            }\n        }\n    }\n\n    /// Ključevi od najmanjeg do najvećeg.\n    pub fn to_vec(&self) -> Vec<i32> {\n        self.keys.clone()\n    }\n}\n"
 },
 "bench": {
  "trazenje": [
   {
    "n": 100,
    "sorted_vec": 12.5,
    "search_tree": 40.9,
    "b_tree": 22,
    "narrow": 33.7,
    "wide": 37.4,
    "std": 28.8
   },
   {
    "n": 1000,
    "sorted_vec": 19.2,
    "search_tree": 62.4,
    "b_tree": 35.5,
    "narrow": 57.5,
    "wide": 49,
    "std": 45.8
   },
   {
    "n": 10000,
    "sorted_vec": 27.8,
    "search_tree": 94,
    "b_tree": 52.4,
    "narrow": 99,
    "wide": 82,
    "std": 61.1
   },
   {
    "n": 100000,
    "sorted_vec": 45.8,
    "search_tree": 169.6,
    "b_tree": 82.6,
    "narrow": 178.8,
    "wide": 96.3,
    "std": 90.6
   },
   {
    "n": 1000000,
    "sorted_vec": 136.3,
    "search_tree": 400.4,
    "b_tree": 158.6,
    "narrow": 493.4,
    "wide": 184.1,
    "std": 176.2
   }
  ],
  "dodavanje": [
   {
    "n": 100,
    "sorted_vec": 36.6,
    "search_tree": 50.5,
    "b_tree": 44.6,
    "narrow": 74.6,
    "wide": 47.8,
    "std": 49.5
   },
   {
    "n": 1000,
    "sorted_vec": 69.8,
    "search_tree": 72.6,
    "b_tree": 63.8,
    "narrow": 111.4,
    "wide": 81.9,
    "std": 69.1
   },
   {
    "n": 10000,
    "sorted_vec": 349,
    "search_tree": 101.2,
    "b_tree": 78.8,
    "narrow": 148.1,
    "wide": 98.7,
    "std": 84.6
   },
   {
    "n": 100000,
    "sorted_vec": 4107.8,
    "search_tree": 165.3,
    "b_tree": 106.1,
    "narrow": 210.8,
    "wide": 126.6,
    "std": 113.4
   },
   {
    "n": 1000000,
    "sorted_vec": null,
    "search_tree": 319,
    "b_tree": 159.3,
    "narrow": 394.6,
    "wide": 178.6,
    "std": 165.9
   }
  ],
  "uzlazno": [
   {
    "n": 100,
    "sorted_vec": 21.4,
    "search_tree": 147.3,
    "b_tree": 25.1,
    "narrow": 62.1,
    "wide": 33.3,
    "std": 34.3
   },
   {
    "n": 1000,
    "sorted_vec": 24.7,
    "search_tree": 1384,
    "b_tree": 58.7,
    "narrow": 109.7,
    "wide": 70.2,
    "std": 60.1
   },
   {
    "n": 10000,
    "sorted_vec": 47.1,
    "search_tree": 13714.5,
    "b_tree": 71.7,
    "narrow": 126.4,
    "wide": 95,
    "std": 71.7
   },
   {
    "n": 100000,
    "sorted_vec": 43.3,
    "search_tree": null,
    "b_tree": 76.7,
    "narrow": 134.7,
    "wide": 107.8,
    "std": 86.1
   },
   {
    "n": 1000000,
    "sorted_vec": 69.2,
    "search_tree": null,
    "b_tree": 93.6,
    "narrow": 169.3,
    "wide": 136.6,
    "std": 97.9
   }
  ]
 },
 "concepts": []
};
