// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "all_prefixes": "use std::collections::HashMap;\n\n#[derive(Default)]\npub struct Trie {\n    /// Početak → da li je i sam ubačena reč.\n    starts: HashMap<String, bool>,\n}\n\nimpl Trie {\n    pub fn new() -> Self {\n        Self::default()\n    }\n\n    pub fn insert(&mut self, word: String) {\n        // Svi početci kraći od cele reči, od praznog. Onaj koji već\n        // postoji se ne dira: možda je ranije ubačen kao reč.\n        for end in 0..word.len() {\n            if !self.starts.contains_key(&word[..end]) {\n                self.starts.insert(word[..end].to_string(), false);\n            }\n        }\n        // Cela reč: ovo sme da prepiše false.\n        self.starts.insert(word, true);\n    }\n\n    pub fn search(&self, word: String) -> bool {\n        // Nema ključa, ili ga ima samo kao početak: oba su false.\n        self.starts.get(&word) == Some(&true)\n    }\n\n    pub fn starts_with(&self, prefix: String) -> bool {\n        self.starts.contains_key(&prefix)\n    }\n}\n",
  "arena": "#[derive(Default)]\nstruct Node {\n    /// Redni broj deteta. Nula znači „nema ga“: na mestu 0 je koren, a on\n    /// nije ničije dete.\n    children: [u32; 26],\n    /// Ovde se završava ubačena reč, a ne samo prolazi.\n    is_word: bool,\n}\n\npub struct Trie {\n    nodes: Vec<Node>,\n}\n\nimpl Trie {\n    pub fn new() -> Self {\n        // Koren postoji od početka.\n        Trie {\n            nodes: vec![Node::default()],\n        }\n    }\n\n    pub fn insert(&mut self, word: String) {\n        let mut at = 0;\n        for letter in word.bytes() {\n            let slot = usize::from(letter - b'a');\n            let mut next = self.nodes[at].children[slot];\n            if next == 0 {\n                // Nov čvor ide na kraj niza, pa mu je broj sadašnja dužina.\n                next = self.nodes.len() as u32;\n                self.nodes[at].children[slot] = next;\n                self.nodes.push(Node::default());\n            }\n            at = next as usize;\n        }\n        self.nodes[at].is_word = true;\n    }\n\n    /// Čvor do kog vodi tekst, ili `None` ako se put negde prekine.\n    fn walk(&self, text: &str) -> Option<&Node> {\n        let mut node = &self.nodes[0];\n        for letter in text.bytes() {\n            match node.children[usize::from(letter - b'a')] {\n                0 => return None,\n                next => node = &self.nodes[next as usize],\n            }\n        }\n        Some(node)\n    }\n\n    pub fn search(&self, word: String) -> bool {\n        // Put mora da postoji, i da se baš tu završava reč.\n        self.walk(&word).is_some_and(|node| node.is_word)\n    }\n\n    pub fn starts_with(&self, prefix: String) -> bool {\n        // Dovoljno je da put postoji.\n        self.walk(&prefix).is_some()\n    }\n}\n\nimpl Default for Trie {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n",
  "boxed_children": "#[derive(Default)]\nstruct Node {\n    /// Mesto 0 je za „a“, 25 za „z“. Svaki čvor je posebno zauzet.\n    children: [Option<Box<Node>>; 26],\n    /// Ovde se završava ubačena reč, a ne samo prolazi.\n    is_word: bool,\n}\n\n#[derive(Default)]\npub struct Trie {\n    root: Node,\n}\n\nimpl Trie {\n    pub fn new() -> Self {\n        Self::default()\n    }\n\n    pub fn insert(&mut self, word: String) {\n        let mut node = &mut self.root;\n        for letter in word.bytes() {\n            let place = &mut node.children[usize::from(letter - b'a')];\n            // Prazno mesto dobije nov čvor; popunjeno ostaje kakvo je.\n            node = place.get_or_insert_with(Box::default);\n        }\n        node.is_word = true;\n    }\n\n    /// Čvor do kog vodi tekst, ili `None` ako se put negde prekine.\n    fn walk(&self, text: &str) -> Option<&Node> {\n        let mut node = &self.root;\n        for letter in text.bytes() {\n            let place = &node.children[usize::from(letter - b'a')];\n            node = place.as_deref()?;\n        }\n        Some(node)\n    }\n\n    pub fn search(&self, word: String) -> bool {\n        // Put mora da postoji, i da se baš tu završava reč.\n        self.walk(&word).is_some_and(|node| node.is_word)\n    }\n\n    pub fn starts_with(&self, prefix: String) -> bool {\n        // Dovoljno je da put postoji.\n        self.walk(&prefix).is_some()\n    }\n}\n",
  "map_children": "use std::collections::HashMap;\n\n#[derive(Default)]\nstruct Node {\n    children: HashMap<u8, Node>,\n    /// Ovde se završava ubačena reč, a ne samo prolazi.\n    is_word: bool,\n}\n\n#[derive(Default)]\npub struct Trie {\n    root: Node,\n}\n\nimpl Trie {\n    pub fn new() -> Self {\n        Self::default()\n    }\n\n    pub fn insert(&mut self, word: String) {\n        let mut node = &mut self.root;\n        for letter in word.bytes() {\n            // Dete koje postoji, ili novo i prazno na njegovom mestu.\n            node = node.children.entry(letter).or_default();\n        }\n        node.is_word = true;\n    }\n\n    /// Čvor do kog vodi tekst, ili `None` ako se put negde prekine.\n    fn walk(&self, text: &str) -> Option<&Node> {\n        let mut node = &self.root;\n        for letter in text.bytes() {\n            node = node.children.get(&letter)?;\n        }\n        Some(node)\n    }\n\n    pub fn search(&self, word: String) -> bool {\n        // Put mora da postoji, i da se baš tu završava reč.\n        self.walk(&word).is_some_and(|node| node.is_word)\n    }\n\n    pub fn starts_with(&self, prefix: String) -> bool {\n        // Dovoljno je da put postoji.\n        self.walk(&prefix).is_some()\n    }\n}\n",
  "ordered_set": "use std::collections::BTreeSet;\nuse std::ops::Bound::{Included, Unbounded};\n\n#[derive(Default)]\npub struct Trie {\n    words: BTreeSet<String>,\n}\n\nimpl Trie {\n    pub fn new() -> Self {\n        Self::default()\n    }\n\n    pub fn insert(&mut self, word: String) {\n        // Tekst se ne kopira: skup preuzme onaj koji je stigao.\n        self.words.insert(word);\n    }\n\n    pub fn search(&self, word: String) -> bool {\n        self.words.contains(&word)\n    }\n\n    pub fn starts_with(&self, prefix: String) -> bool {\n        // Opseg počinje od samog teksta koji se traži, i nema gornju\n        // granicu. Uzima se samo prvi član.\n        let from = (Included(prefix.as_str()), Unbounded);\n        let first = self.words.range::<str, _>(from).next();\n        // Ako ni on ne počinje tako, ne počinje nijedan.\n        first.is_some_and(|word| word.starts_with(&prefix))\n    }\n}\n"
 },
 "bench": {
  "insert": [
   {
    "n": 10,
    "all_prefixes": 1391.7,
    "ordered_set": 166,
    "map_children": 783.4,
    "boxed_children": 375.6,
    "arena": 209.1
   },
   {
    "n": 100,
    "all_prefixes": 1217.3,
    "ordered_set": 137.7,
    "map_children": 574.8,
    "boxed_children": 245.1,
    "arena": 108.6
   },
   {
    "n": 1000,
    "all_prefixes": 1040.8,
    "ordered_set": 178.4,
    "map_children": 669.4,
    "boxed_children": 384.7,
    "arena": 98
   },
   {
    "n": 10000,
    "all_prefixes": 890.3,
    "ordered_set": 229.9,
    "map_children": 665.1,
    "boxed_children": 479.8,
    "arena": 114.6
   },
   {
    "n": 30000,
    "all_prefixes": 1193.4,
    "ordered_set": 303.5,
    "map_children": 769.1,
    "boxed_children": 412.7,
    "arena": 145.5
   }
  ],
  "query": [
   {
    "n": 10,
    "all_prefixes": 64,
    "ordered_set": 78.1,
    "map_children": 131.1,
    "boxed_children": 37,
    "arena": 38.5
   },
   {
    "n": 100,
    "all_prefixes": 68.2,
    "ordered_set": 128.7,
    "map_children": 168.5,
    "boxed_children": 41.2,
    "arena": 46.2
   },
   {
    "n": 1000,
    "all_prefixes": 76.1,
    "ordered_set": 193.6,
    "map_children": 209.1,
    "boxed_children": 61.3,
    "arena": 58.9
   },
   {
    "n": 10000,
    "all_prefixes": 108,
    "ordered_set": 274.1,
    "map_children": 302.6,
    "boxed_children": 124.8,
    "arena": 111.3
   },
   {
    "n": 30000,
    "all_prefixes": 139.7,
    "ordered_set": 343.6,
    "map_children": 440.1,
    "boxed_children": 166.4,
    "arena": 118.5
   }
  ],
  "mixed": [
   {
    "n": 10,
    "all_prefixes": 714.9,
    "ordered_set": 121.6,
    "map_children": 449.9,
    "boxed_children": 214.3,
    "arena": 126.4
   },
   {
    "n": 100,
    "all_prefixes": 569.5,
    "ordered_set": 127.1,
    "map_children": 370.9,
    "boxed_children": 152.3,
    "arena": 73.3
   },
   {
    "n": 1000,
    "all_prefixes": 584.9,
    "ordered_set": 177.9,
    "map_children": 457.9,
    "boxed_children": 229.5,
    "arena": 85.5
   },
   {
    "n": 10000,
    "all_prefixes": 557.6,
    "ordered_set": 259.3,
    "map_children": 524,
    "boxed_children": 297,
    "arena": 101.4
   },
   {
    "n": 30000,
    "all_prefixes": 670.2,
    "ordered_set": 315.2,
    "map_children": 590.7,
    "boxed_children": 274.7,
    "arena": 124.6
   }
  ],
  "long_insert": [
   {
    "n": 10,
    "all_prefixes": 78851.6,
    "ordered_set": 168.8,
    "map_children": 15599.6,
    "boxed_children": 8860.3,
    "arena": 5140.6
   },
   {
    "n": 100,
    "all_prefixes": 65496.8,
    "ordered_set": 127.7,
    "map_children": 15954.7,
    "boxed_children": 16239.2,
    "arena": 2073.1
   },
   {
    "n": 1000,
    "all_prefixes": 77107.8,
    "ordered_set": 159.4,
    "map_children": 28830.8,
    "boxed_children": 17938.6,
    "arena": 3300.8
   }
  ],
  "long_query": [
   {
    "n": 10,
    "all_prefixes": 138.2,
    "ordered_set": 88.5,
    "map_children": 2540.8,
    "boxed_children": 458.7,
    "arena": 455.1
   },
   {
    "n": 100,
    "all_prefixes": 170.5,
    "ordered_set": 138.8,
    "map_children": 2649.3,
    "boxed_children": 957.7,
    "arena": 545.8
   },
   {
    "n": 1000,
    "all_prefixes": 261.5,
    "ordered_set": 200.5,
    "map_children": 5120.4,
    "boxed_children": 4562.2,
    "arena": 1669.6
   }
  ],
  "memory": [
   {
    "n": 10,
    "all_prefixes": 459,
    "ordered_set": 37.2,
    "map_children": 1629.2,
    "boxed_children": 1425.6,
    "arena": 1384.8
   },
   {
    "n": 100,
    "all_prefixes": 378.7,
    "ordered_set": 43.1,
    "map_children": 1681.4,
    "boxed_children": 1496.9,
    "arena": 1106.2
   },
   {
    "n": 1000,
    "all_prefixes": 306.4,
    "ordered_set": 48.1,
    "map_children": 1353.7,
    "boxed_children": 1227.3,
    "arena": 884.8
   },
   {
    "n": 10000,
    "all_prefixes": 248.4,
    "ordered_set": 45.4,
    "map_children": 1075.4,
    "boxed_children": 990.8,
    "arena": 707.8
   },
   {
    "n": 30000,
    "all_prefixes": 318.9,
    "ordered_set": 43.6,
    "map_children": 972.9,
    "boxed_children": 900.3,
    "arena": 471.9
   }
  ],
  "long_memory": [
   {
    "n": 10,
    "all_prefixes": 33623.1,
    "ordered_set": 230.4,
    "map_children": 55007.6,
    "boxed_children": 43200,
    "arena": 22120.8
   },
   {
    "n": 100,
    "all_prefixes": 30912.4,
    "ordered_set": 237.6,
    "map_children": 54636.9,
    "boxed_children": 42932.2,
    "arena": 35389.7
   },
   {
    "n": 1000,
    "all_prefixes": 28746.7,
    "ordered_set": 241.3,
    "map_children": 54343.3,
    "boxed_children": 42703,
    "arena": 28311.6
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Strings",
     "tekst.html"
    ],
    [
     "Trie",
     "trie.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Trie",
     "trie.html"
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
     "BTreeSet",
     "btreeset.html"
    ],
    [
     "HashMap",
     "hashmap.html"
    ],
    [
     "String",
     "string.html"
    ],
    [
     "Trie",
     "trie.html"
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
     "Default",
     "default.html"
    ],
    [
     "entry",
     "entry.html"
    ],
    [
     "get_or_insert_with",
     "get-or-insert-with.html"
    ],
    [
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "? operator",
     "operator-upitnik.html"
    ],
    [
     "Option<Box<T>>",
     "option-box.html"
    ],
    [
     "or_default",
     "or-default.html"
    ]
   ]
  ]
 ]
};
