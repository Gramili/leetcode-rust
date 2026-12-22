// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "branching_trie": "#[derive(Default)]\nstruct Node {\n    /// Redni broj deteta u nizu čvorova; nula znači da deteta nema.\n    children: [u32; 26],\n    /// Ovde se završava dodata reč, a ne samo prolazi.\n    is_word: bool,\n}\n\npub struct WordDictionary {\n    nodes: Vec<Node>,\n}\n\nimpl WordDictionary {\n    pub fn new() -> Self {\n        // Koren je na mestu 0.\n        WordDictionary {\n            nodes: vec![Node::default()],\n        }\n    }\n\n    pub fn add_word(&mut self, word: String) {\n        let mut at = 0;\n        for letter in word.bytes() {\n            let slot = usize::from(letter - b'a');\n            let mut next = self.nodes[at].children[slot];\n            if next == 0 {\n                next = self.nodes.len() as u32;\n                self.nodes[at].children[slot] = next;\n                self.nodes.push(Node::default());\n            }\n            at = next as usize;\n        }\n        self.nodes[at].is_word = true;\n    }\n\n    pub fn search(&self, word: String) -> bool {\n        self.matches(0, word.as_bytes())\n    }\n\n    /// Može li od čvora `at` da se pročita ceo ostatak obrasca.\n    fn matches(&self, at: u32, pattern: &[u8]) -> bool {\n        let node = &self.nodes[at as usize];\n        match pattern {\n            // Obrazac je potrošen: važi samo ako je tu i kraj reči.\n            [] => node.is_word,\n            // Tačka: probaj svako dete koje postoji, dok neko ne uspe.\n            [b'.', rest @ ..] => node\n                .children\n                .iter()\n                .any(|&next| next != 0 && self.matches(next, rest)),\n            // Slovo: samo jedno dete dolazi u obzir.\n            [letter, rest @ ..] => {\n                let next = node.children[usize::from(letter - b'a')];\n                next != 0 && self.matches(next, rest)\n            }\n        }\n    }\n}\n\nimpl Default for WordDictionary {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n",
  "by_length": "#[derive(Default)]\npub struct WordDictionary {\n    /// Na mestu L su sve reči od L slova, spojene u jedan niz bajtova.\n    by_length: Vec<Vec<u8>>,\n}\n\nimpl WordDictionary {\n    pub fn new() -> Self {\n        Self::default()\n    }\n\n    pub fn add_word(&mut self, word: String) {\n        let len = word.len();\n        if self.by_length.len() <= len {\n            self.by_length.resize_with(len + 1, Vec::new);\n        }\n        self.by_length[len].extend_from_slice(word.as_bytes());\n    }\n\n    pub fn search(&self, word: String) -> bool {\n        // Tačka zamenjuje tačno jedno slovo, pa druge dužine otpadaju.\n        let Some(words) = self.by_length.get(word.len()) else {\n            return false;\n        };\n        // Svaki isečak od L bajtova je jedna reč.\n        words.chunks_exact(word.len()).any(|stored| {\n            let mut pairs = stored.iter().zip(word.bytes());\n            pairs.all(|(&have, want)| want == b'.' || want == have)\n        })\n    }\n}\n",
  "letter_sets": "#[derive(Default)]\nstruct Group {\n    /// Koliko je reči ove dužine dodato.\n    count: usize,\n    /// Blokovi od po 128 reči. Blok ima 26 · L brojeva, po jedan za svaki\n    /// par (mesto, slovo); bit k je k-ta reč tog bloka.\n    sets: Vec<u128>,\n}\n\n#[derive(Default)]\npub struct WordDictionary {\n    /// Na mestu L su reči od L slova.\n    by_length: Vec<Group>,\n}\n\nimpl WordDictionary {\n    pub fn new() -> Self {\n        Self::default()\n    }\n\n    pub fn add_word(&mut self, word: String) {\n        let len = word.len();\n        if self.by_length.len() <= len {\n            self.by_length.resize_with(len + 1, Group::default);\n        }\n        let group = &mut self.by_length[len];\n        let bit = group.count % 128;\n        if bit == 0 {\n            // Prethodni blok je pun: dodaj nov, sa praznim skupovima.\n            group.sets.resize(group.sets.len() + 26 * len, 0);\n        }\n        // Reč ide u poslednji blok, u po jedan skup za svako svoje slovo.\n        let block = group.sets.len() - 26 * len;\n        for (place, letter) in word.bytes().enumerate() {\n            let slot = usize::from(letter - b'a');\n            group.sets[block + 26 * place + slot] |= 1 << bit;\n        }\n        group.count += 1;\n    }\n\n    pub fn search(&self, word: String) -> bool {\n        let Some(group) = self.by_length.get(word.len()) else {\n            return false;\n        };\n        group.sets.chunks_exact(26 * word.len()).any(|block| {\n            // Kreni od svih 128 reči, pa zadrži one koje imaju svako slovo.\n            let mut left = !0;\n            for (sets, letter) in block.chunks_exact(26).zip(word.bytes()) {\n                // Tačka ne postavlja uslov, pa se njeno mesto preskače.\n                if letter != b'.' {\n                    left &= sets[usize::from(letter - b'a')];\n                }\n                // Niko nije ostao: ostala slova to ne mogu da promene.\n                if left == 0 {\n                    return false;\n                }\n            }\n            true\n        })\n    }\n}\n"
 },
 "bench": {
  "add": [
   {
    "n": 10,
    "by_length": 158.3,
    "branching_trie": 183.5,
    "letter_sets": 230.5
   },
   {
    "n": 100,
    "by_length": 46.6,
    "branching_trie": 89.2,
    "letter_sets": 64.8
   },
   {
    "n": 1000,
    "by_length": 40.4,
    "branching_trie": 83.7,
    "letter_sets": 49.4
   },
   {
    "n": 10000,
    "by_length": 26.3,
    "branching_trie": 88,
    "letter_sets": 42.5
   }
  ],
  "exact": [
   {
    "n": 10,
    "by_length": 34.7,
    "branching_trie": 34.4,
    "letter_sets": 34
   },
   {
    "n": 100,
    "by_length": 70.2,
    "branching_trie": 39.4,
    "letter_sets": 35.4
   },
   {
    "n": 1000,
    "by_length": 323,
    "branching_trie": 57.3,
    "letter_sets": 43.5
   },
   {
    "n": 10000,
    "by_length": 2704.6,
    "branching_trie": 86.6,
    "letter_sets": 154.2
   }
  ],
  "back": [
   {
    "n": 10,
    "by_length": 37.7,
    "branching_trie": 45.8,
    "letter_sets": 33.9
   },
   {
    "n": 100,
    "by_length": 73,
    "branching_trie": 58.5,
    "letter_sets": 34.4
   },
   {
    "n": 1000,
    "by_length": 293.2,
    "branching_trie": 89.7,
    "letter_sets": 41.2
   },
   {
    "n": 10000,
    "by_length": 2198.7,
    "branching_trie": 109.3,
    "letter_sets": 128.6
   }
  ],
  "front": [
   {
    "n": 10,
    "by_length": 35.5,
    "branching_trie": 172.7,
    "letter_sets": 33.6
   },
   {
    "n": 100,
    "by_length": 86.3,
    "branching_trie": 468.1,
    "letter_sets": 34.6
   },
   {
    "n": 1000,
    "by_length": 445.6,
    "branching_trie": 691.4,
    "letter_sets": 41.6
   },
   {
    "n": 10000,
    "by_length": 3489.8,
    "branching_trie": 1070.5,
    "letter_sets": 138.6
   }
  ],
  "dense": [
   {
    "n": 10,
    "by_length": 46.4,
    "branching_trie": 189.2,
    "letter_sets": 29.1
   },
   {
    "n": 100,
    "by_length": 239.4,
    "branching_trie": 696.6,
    "letter_sets": 29.7
   },
   {
    "n": 1000,
    "by_length": 2156,
    "branching_trie": 2272.4,
    "letter_sets": 71.8
   },
   {
    "n": 10000,
    "by_length": 15434.4,
    "branching_trie": 4380.4,
    "letter_sets": 365
   }
  ],
  "many": [
   {
    "n": 10,
    "by_length": 42.9,
    "branching_trie": 699.7,
    "letter_sets": 34.3
   },
   {
    "n": 100,
    "by_length": 128.4,
    "branching_trie": 4886.9,
    "letter_sets": 35.5
   },
   {
    "n": 1000,
    "by_length": 456.2,
    "branching_trie": 20207.1,
    "letter_sets": 34.4
   },
   {
    "n": 10000,
    "by_length": 544.4,
    "branching_trie": 19832.8,
    "letter_sets": 40.3
   }
  ],
  "memory": [
   {
    "n": 10,
    "by_length": 58.4,
    "branching_trie": 1384.8,
    "letter_sets": 1314.4
   },
   {
    "n": 100,
    "by_length": 17.2,
    "branching_trie": 1106.2,
    "letter_sets": 173
   },
   {
    "n": 1000,
    "by_length": 11.3,
    "branching_trie": 884.8,
    "letter_sets": 33.9
   },
   {
    "n": 10000,
    "by_length": 8.7,
    "branching_trie": 707.8,
    "letter_sets": 26.7
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Bit manipulation",
     "operacije-nad-bitovima.html"
    ],
    [
     "Strings",
     "tekst.html"
    ],
    [
     "Trie",
     "trie.html"
    ],
    [
     "Wildcard matching",
     "dzokeri-u-obrascu.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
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
     "Bitmask",
     "bitmaska.html"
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "chunks_exact",
     "chunks-exact.html"
    ],
    [
     "Default",
     "default.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "Slice patterns",
     "sabloni-isecaka.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
