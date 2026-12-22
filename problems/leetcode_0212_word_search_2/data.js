// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "prefix_map": "use std::collections::HashMap;\n\npub fn find_words(mut board: Vec<Vec<char>>, words: Vec<String>) -> Vec<String> {\n    struct Search {\n        /// Svaki početak svake reči; true ako je to cela, još nenađena reč.\n        starts: HashMap<String, bool>,\n        /// Slova na trenutnom putu.\n        text: String,\n        found: Vec<String>,\n    }\n\n    fn visit(s: &mut Search, board: &mut [Vec<char>], r: usize, c: usize) {\n        let Some(&letter) = board.get(r).and_then(|row| row.get(c)) else {\n            return;\n        };\n        s.text.push(letter);\n        // Nijedna reč ne počinje ovako (ili je polje već na putu): nazad.\n        if let Some(wanted) = s.starts.get_mut(&s.text) {\n            if *wanted {\n                // Gasi se, da ista reč ne bi bila prijavljena i sa drugog puta.\n                *wanted = false;\n                s.found.push(s.text.clone());\n            }\n            // Ne staje se: ova reč može da bude početak neke duže.\n            board[r][c] = '.';\n            visit(s, board, r, c + 1);\n            visit(s, board, r + 1, c);\n            visit(s, board, r, c.wrapping_sub(1));\n            visit(s, board, r.wrapping_sub(1), c);\n            board[r][c] = letter;\n        }\n        s.text.pop();\n    }\n\n    let mut starts = HashMap::new();\n    for word in words {\n        for end in 1..word.len() {\n            if !starts.contains_key(&word[..end]) {\n                starts.insert(word[..end].to_string(), false);\n            }\n        }\n        starts.insert(word, true);\n    }\n\n    let mut search = Search {\n        starts,\n        text: String::new(),\n        found: Vec::new(),\n    };\n    for r in 0..board.len() {\n        for c in 0..board[0].len() {\n            visit(&mut search, &mut board, r, c);\n        }\n    }\n    search.found\n}\n",
  "pruned_trie": "pub fn find_words(board: Vec<Vec<char>>, words: Vec<String>) -> Vec<String> {\n    /// Ivica table i polje na putu. Dete sa tim brojem niko nema.\n    const BLOCKED: u8 = 26;\n\n    struct Node {\n        /// Redni broj deteta; nula znači da ga nema. Mesto 26 je uvek nula.\n        children: [u32; 27],\n        /// Redni broj reči koja se ovde završava, uvećan za jedan.\n        word: u32,\n        /// Koliko dece još ima.\n        alive: u32,\n    }\n\n    struct Search {\n        nodes: Vec<Node>,\n        /// Tabla red za redom, sa okvirom od zabranjenih polja.\n        cells: Vec<u8>,\n        width: usize,\n        found: Vec<usize>,\n    }\n\n    /// Vraća da li je čvor u koji se ušlo skinut.\n    fn visit(s: &mut Search, cell: usize, parent: usize) -> bool {\n        let letter = s.cells[cell];\n        let at = s.nodes[parent].children[usize::from(letter)] as usize;\n        if at == 0 {\n            return false;\n        }\n        let word = std::mem::take(&mut s.nodes[at].word);\n        if word > 0 {\n            s.found.push(word as usize - 1);\n        }\n        // Čvor može da se isprazni samo ako je sada nešto nađeno ili skinuto.\n        let mut shrunk = word > 0;\n        s.cells[cell] = BLOCKED;\n        for next in [cell + 1, cell + s.width, cell - 1, cell - s.width] {\n            shrunk |= visit(s, next, at);\n        }\n        s.cells[cell] = letter;\n\n        if !shrunk || s.nodes[at].alive > 0 {\n            return false;\n        }\n        // Ispod više nema nijedne nenađene reči: otkači čvor od roditelja.\n        s.nodes[parent].children[usize::from(letter)] = 0;\n        s.nodes[parent].alive -= 1;\n        true\n    }\n\n    // Koliko puta tabla ima svako slovo.\n    let mut supply = [0; 26];\n    for letter in board.iter().flatten() {\n        supply[*letter as usize - 'a' as usize] += 1;\n    }\n\n    let new_node = || Node {\n        children: [0; 27],\n        word: 0,\n        alive: 0,\n    };\n    let mut nodes = vec![new_node()];\n    for (i, word) in words.iter().enumerate() {\n        // Reč koja traži više istih slova nego što ih ima ne ulazi u stablo.\n        let mut left = supply;\n        let enough = word.bytes().all(|letter| {\n            let count = &mut left[usize::from(letter - b'a')];\n            *count -= 1;\n            *count >= 0\n        });\n        if !enough {\n            continue;\n        }\n        let mut at = 0;\n        for letter in word.bytes() {\n            let slot = usize::from(letter - b'a');\n            if nodes[at].children[slot] == 0 {\n                nodes[at].children[slot] = nodes.len() as u32;\n                nodes[at].alive += 1;\n                nodes.push(new_node());\n            }\n            at = nodes[at].children[slot] as usize;\n        }\n        nodes[at].word = i as u32 + 1;\n    }\n\n    // Okvir: po jedan red iznad i ispod, i po jedno polje sa strane.\n    let width = board[0].len() + 2;\n    let mut cells = vec![BLOCKED; width * (board.len() + 2)];\n    for (row, inner) in board.iter().zip(cells[width..].chunks_mut(width)) {\n        for (&letter, cell) in row.iter().zip(&mut inner[1..]) {\n            *cell = letter as u8 - b'a';\n        }\n    }\n\n    let mut search = Search {\n        nodes,\n        cells,\n        width,\n        found: Vec::new(),\n    };\n    for cell in width..search.cells.len() - width {\n        visit(&mut search, cell, 0);\n    }\n    let found = search.found.into_iter();\n    found.map(|i| words[i].clone()).collect()\n}\n",
  "trie_walk": "pub fn find_words(board: Vec<Vec<char>>, words: Vec<String>) -> Vec<String> {\n    /// Ivica table i polje na putu. Dete sa tim brojem niko nema.\n    const BLOCKED: u8 = 26;\n\n    struct Node {\n        /// Redni broj deteta; nula znači da ga nema. Mesto 26 je uvek nula.\n        children: [u32; 27],\n        /// Redni broj reči koja se ovde završava, uvećan za jedan.\n        word: u32,\n    }\n\n    struct Search {\n        nodes: Vec<Node>,\n        /// Tabla red za redom, sa okvirom od zabranjenih polja.\n        cells: Vec<u8>,\n        width: usize,\n        found: Vec<usize>,\n    }\n\n    fn visit(s: &mut Search, cell: usize, parent: usize) {\n        let letter = s.cells[cell];\n        let at = s.nodes[parent].children[usize::from(letter)] as usize;\n        // Jedna provera za sve: ivica, polje na putu i slovo bez reči.\n        if at == 0 {\n            return;\n        }\n        let word = std::mem::take(&mut s.nodes[at].word);\n        if word > 0 {\n            s.found.push(word as usize - 1);\n        }\n        s.cells[cell] = BLOCKED;\n        for next in [cell + 1, cell + s.width, cell - 1, cell - s.width] {\n            visit(s, next, at);\n        }\n        s.cells[cell] = letter;\n    }\n\n    let new_node = || Node {\n        children: [0; 27],\n        word: 0,\n    };\n    let mut nodes = vec![new_node()];\n    for (i, word) in words.iter().enumerate() {\n        let mut at = 0;\n        for letter in word.bytes() {\n            let slot = usize::from(letter - b'a');\n            if nodes[at].children[slot] == 0 {\n                nodes[at].children[slot] = nodes.len() as u32;\n                nodes.push(new_node());\n            }\n            at = nodes[at].children[slot] as usize;\n        }\n        nodes[at].word = i as u32 + 1;\n    }\n\n    // Okvir: po jedan red iznad i ispod, i po jedno polje sa strane.\n    let width = board[0].len() + 2;\n    let mut cells = vec![BLOCKED; width * (board.len() + 2)];\n    for (row, inner) in board.iter().zip(cells[width..].chunks_mut(width)) {\n        for (&letter, cell) in row.iter().zip(&mut inner[1..]) {\n            *cell = letter as u8 - b'a';\n        }\n    }\n\n    let mut search = Search {\n        nodes,\n        cells,\n        width,\n        found: Vec::new(),\n    };\n    for cell in width..search.cells.len() - width {\n        visit(&mut search, cell, 0);\n    }\n    let found = search.found.into_iter();\n    found.map(|i| words[i].clone()).collect()\n}\n",
  "word_by_word": "pub fn find_words(mut board: Vec<Vec<char>>, words: Vec<String>) -> Vec<String> {\n    fn read(board: &mut [Vec<char>], (r, c): (usize, usize), rest: &[char]) -> bool {\n        // Nema više slova: cela reč je pročitana.\n        let [first, rest @ ..] = rest else {\n            return true;\n        };\n        // Van table, pogrešno slovo, ili tačka na polju koje je već na putu.\n        let cell = board.get_mut(r).and_then(|row| row.get_mut(c));\n        let Some(cell) = cell.filter(|cell| **cell == *first) else {\n            return false;\n        };\n\n        *cell = '.';\n        let found = [\n            (r, c + 1),\n            (r + 1, c),\n            (r, c.wrapping_sub(1)),\n            (r.wrapping_sub(1), c),\n        ]\n        .into_iter()\n        .any(|next| read(board, next, rest));\n        // Povlačenje: polje opet sme da se upotrebi.\n        board[r][c] = *first;\n        found\n    }\n\n    let (rows, cols) = (board.len(), board[0].len());\n    words\n        .into_iter()\n        .filter(|word| {\n            let letters: Vec<char> = word.chars().collect();\n            // Za svaku reč ponovo cela tabla, od prvog polja.\n            (0..rows)\n                .flat_map(|r| (0..cols).map(move |c| (r, c)))\n                .any(|start| read(&mut board, start, &letters))\n        })\n        .collect()\n}\n"
 },
 "bench": {
  "plain": [
   {
    "n": 10,
    "word_by_word": 8610,
    "prefix_map": 30130,
    "trie_walk": 5778,
    "pruned_trie": 5781
   },
   {
    "n": 100,
    "word_by_word": 73055,
    "prefix_map": 180043,
    "trie_walk": 28669,
    "pruned_trie": 30254
   },
   {
    "n": 1000,
    "word_by_word": 711371,
    "prefix_map": 1435303,
    "trie_walk": 214355,
    "pruned_trie": 229839
   },
   {
    "n": 10000,
    "word_by_word": 7218186,
    "prefix_map": 11206255,
    "trie_walk": 2064736,
    "pruned_trie": 2159380
   }
  ],
  "only_a": [
   {
    "n": 10,
    "word_by_word": 25714165,
    "prefix_map": 225243552,
    "trie_walk": 30035593,
    "pruned_trie": 3302
   },
   {
    "n": 100,
    "word_by_word": 349036001,
    "prefix_map": 235613778,
    "trie_walk": 30044532,
    "pruned_trie": 7335
   },
   {
    "n": 1000,
    "word_by_word": null,
    "prefix_map": 230341577,
    "trie_walk": 30112484,
    "pruned_trie": 43636
   },
   {
    "n": 10000,
    "word_by_word": null,
    "prefix_map": 230790076,
    "trie_walk": 30813936,
    "pruned_trie": 484068
   }
  ],
  "rare_end": [
   {
    "n": 10,
    "word_by_word": 27514865,
    "prefix_map": 31979949,
    "trie_walk": 4423726,
    "pruned_trie": 4651957
   },
   {
    "n": 100,
    "word_by_word": 280748249,
    "prefix_map": 33311548,
    "trie_walk": 4533093,
    "pruned_trie": 4835602
   },
   {
    "n": 1000,
    "word_by_word": null,
    "prefix_map": 35201570,
    "trie_walk": 5000584,
    "pruned_trie": 4946365
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Grid traversal",
     "kretanje-po-mrezi.html"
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
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Pruning",
     "odsecanje.html"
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
     "Matrix",
     "matrica.html"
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
     "chunks",
     "chunks.html"
    ],
    [
     "flat_map",
     "flat-map.html"
    ],
    [
     "get",
     "get.html"
    ],
    [
     "if let",
     "if-let.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "mem::take",
     "mem-take.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "Slice patterns",
     "sabloni-isecaka.html"
    ],
    [
     "wrapping_add",
     "wrapping-add.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
