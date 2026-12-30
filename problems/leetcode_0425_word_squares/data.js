// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "prefix_map": "use std::collections::HashMap;\n\npub fn word_squares(words: Vec<String>) -> Vec<Vec<String>> {\n    type Square = Vec<String>;\n\n    /// Početak, pa redni brojevi svih reči koje tako počinju.\n    type Starts<'a> = HashMap<&'a [u8], Vec<usize>>;\n\n    fn fill(\n        words: &[String],\n        starts: &Starts,\n        // Redni brojevi reči u već popunjenim redovima.\n        rows: &mut Vec<usize>,\n        all: &mut Vec<Square>,\n    ) {\n        let row = rows.len();\n        if row == words[0].len() {\n            all.push(rows.iter().map(|&i| words[i].clone()).collect());\n            return;\n        }\n        // Kolona `row` u već popunjenim redovima je početak sledeće reči.\n        let column = rows.iter().map(|&i| words[i].as_bytes()[row]);\n        let start: Vec<u8> = column.collect();\n        let Some(matching) = starts.get(start.as_slice()) else {\n            return;\n        };\n        for &i in matching {\n            rows.push(i);\n            fill(words, starts, rows, all);\n            rows.pop();\n        }\n    }\n\n    let mut starts = Starts::new();\n    for (i, word) in words.iter().enumerate() {\n        // I prazan početak: prvi red sme da bude bilo koja reč.\n        for end in 0..word.len() {\n            starts.entry(&word.as_bytes()[..end]).or_default().push(i);\n        }\n    }\n    let mut all = Vec::new();\n    fill(&words, &starts, &mut Vec::new(), &mut all);\n    all\n}\n",
  "scan_all": "pub fn word_squares(words: Vec<String>) -> Vec<Vec<String>> {\n    type Square = Vec<String>;\n\n    /// Dopuni kvadrat od reda `rows.len()` nadalje, na sve načine.\n    fn fill(words: &[String], rows: &mut Vec<usize>, all: &mut Vec<Square>) {\n        let row = rows.len();\n        if row == words[0].len() {\n            all.push(rows.iter().map(|&i| words[i].clone()).collect());\n            return;\n        }\n        for (i, word) in words.iter().enumerate() {\n            // Reč iznad već ima slovo u ovoj koloni, i ono mora da bude i ovde.\n            let mut above = rows.iter().zip(word.bytes());\n            if above.all(|(&r, letter)| words[r].as_bytes()[row] == letter) {\n                rows.push(i);\n                fill(words, rows, all);\n                rows.pop();\n            }\n        }\n    }\n\n    let mut all = Vec::new();\n    fill(&words, &mut Vec::new(), &mut all);\n    all\n}\n",
  "sorted_range": "pub fn word_squares(mut words: Vec<String>) -> Vec<Vec<String>> {\n    type Square = Vec<String>;\n\n    fn fill(words: &[String], rows: &mut Vec<usize>, all: &mut Vec<Square>) {\n        let row = rows.len();\n        if row == words[0].len() {\n            all.push(rows.iter().map(|&i| words[i].clone()).collect());\n            return;\n        }\n        let column = rows.iter().map(|&i| words[i].as_bytes()[row]);\n        let start: Vec<u8> = column.collect();\n        let start_of = |word: &String| word.as_bytes()[..row].cmp(&start);\n        // Prva reč čiji početak nije manji, pa prva čiji je veći.\n        let from = words.partition_point(|word| start_of(word).is_lt());\n        let to = words.partition_point(|word| start_of(word).is_le());\n        for i in from..to {\n            rows.push(i);\n            fill(words, rows, all);\n            rows.pop();\n        }\n    }\n\n    words.sort_unstable();\n    let mut all = Vec::new();\n    fill(&words, &mut Vec::new(), &mut all);\n    all\n}\n",
  "trie_cells": "pub fn word_squares(words: Vec<String>) -> Vec<Vec<String>> {\n    #[derive(Clone, Default)]\n    struct Node {\n        /// Bit po slovu: kojim slovima neka reč odavde nastavlja.\n        letters: u32,\n        /// Redni broj deteta, a posle poslednjeg slova redni broj reči.\n        next: [u32; 26],\n    }\n\n    struct Search<'a> {\n        words: &'a [String],\n        nodes: Vec<Node>,\n        /// Za svaki red čvor njegovog početka; kod gotovog reda broj reči.\n        at: Vec<usize>,\n        squares: Vec<Vec<String>>,\n    }\n\n    /// Upiši polje (row, col); popunjava se samo od dijagonale nadesno.\n    fn fill(s: &mut Search, row: usize, col: usize) {\n        if row == s.at.len() {\n            let square = s.at.iter().map(|&i| s.words[i].clone());\n            s.squares.push(square.collect());\n            return;\n        }\n        let last = col + 1 == s.at.len();\n        // Iza kraja reda ide dijagonala sledećeg.\n        let below = if last { row + 1 } else { row };\n        let after = if last { below } else { col + 1 };\n        // Isto slovo nastavlja red `row` i, preko dijagonale, red `col`.\n        let (own, other) = (s.at[row], s.at[col]);\n        let mut both = s.nodes[own].letters & s.nodes[other].letters;\n        while both != 0 {\n            let letter = both.trailing_zeros() as usize;\n            both &= both - 1;\n            s.at[row] = s.nodes[own].next[letter] as usize;\n            s.at[col] = s.nodes[other].next[letter] as usize;\n            fill(s, below, after);\n        }\n        s.at[row] = own;\n        s.at[col] = other;\n    }\n\n    let size = words[0].len();\n    let mut nodes = vec![Node::default()];\n    for (i, word) in words.iter().enumerate() {\n        let mut at = 0;\n        for (depth, letter) in word.bytes().enumerate() {\n            let slot = usize::from(letter - b'a');\n            nodes[at].letters |= 1 << slot;\n            if depth + 1 == size {\n                nodes[at].next[slot] = i as u32;\n            } else if nodes[at].next[slot] == 0 {\n                nodes[at].next[slot] = nodes.len() as u32;\n                nodes.push(Node::default());\n            }\n            at = nodes[at].next[slot] as usize;\n        }\n    }\n    let mut search = Search {\n        words: &words,\n        nodes,\n        at: vec![0; size],\n        squares: Vec::new(),\n    };\n    fill(&mut search, 0, 0);\n    search.squares\n}\n"
 },
 "bench": {
  "plain": [
   {
    "n": 10,
    "scan_all": 680,
    "prefix_map": 6639,
    "sorted_range": 1844,
    "trie_cells": 966,
    "trie_lists": 2407,
    "squares": 0
   },
   {
    "n": 100,
    "scan_all": 154630,
    "prefix_map": 82031,
    "sorted_range": 87121,
    "trie_cells": 16847,
    "trie_lists": 30528,
    "squares": 0.3
   },
   {
    "n": 1000,
    "scan_all": 274575851,
    "prefix_map": 7997480,
    "sorted_range": 20271620,
    "trie_cells": 2726970,
    "trie_lists": 3140566,
    "squares": 3244.1
   }
  ],
  "dense": [
   {
    "n": 10,
    "scan_all": 44151,
    "prefix_map": 44545,
    "sorted_range": 47667,
    "trie_cells": 34146,
    "trie_lists": 33636,
    "squares": 156.2
   },
   {
    "n": 100,
    "scan_all": 2988822,
    "prefix_map": 944854,
    "sorted_range": 1432234,
    "trie_cells": 576237,
    "trie_lists": 551135,
    "squares": 2160.7
   },
   {
    "n": 1000,
    "scan_all": 1335632013,
    "prefix_map": 74103955,
    "sorted_range": 131451577,
    "trie_cells": 48351671,
    "trie_lists": 51071435,
    "squares": 133222
   }
  ],
  "dead": [
   {
    "n": 10,
    "scan_all": 4532,
    "prefix_map": 9365,
    "sorted_range": 8779,
    "trie_cells": 1422,
    "trie_lists": 3252,
    "squares": 0
   },
   {
    "n": 100,
    "scan_all": 1683085,
    "prefix_map": 436876,
    "sorted_range": 964534,
    "trie_cells": 9391,
    "trie_lists": 90186,
    "squares": 0
   },
   {
    "n": 1000,
    "scan_all": 1733948017,
    "prefix_map": 41681737,
    "sorted_range": 129436965,
    "trie_cells": 67984,
    "trie_lists": 6722590,
    "squares": 0
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Array",
     "niz.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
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
     "Backtracking",
     "vracanje-unazad.html"
    ],
    [
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Constraint propagation",
     "sirenje-ogranicenja.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Set intersection",
     "presek-skupova.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ],
    [
     "Symmetry",
     "simetrija.html"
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "as_bytes",
     "as-bytes.html"
    ],
    [
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "Default",
     "default.html"
    ],
    [
     "entry",
     "entry.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "Lifetimes",
     "zivotni-vek.html"
    ],
    [
     "or_default",
     "or-default.html"
    ],
    [
     "Ordering",
     "ordering.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
