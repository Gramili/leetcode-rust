// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "all_pairs": "pub fn alien_order(words: Vec<String>) -> String {\n    // Skup slova je 32-bitni broj: slovu 'a' pripada najniži bit.\n    let mut letters = 0_u32;\n    for word in &words {\n        for byte in word.bytes() {\n            letters |= 1 << (byte - b'a');\n        }\n    }\n    // before[c] je skup slova koja moraju da dođu pre slova c.\n    let mut before = [0_u32; 26];\n    for (i, later) in words.iter().enumerate() {\n        for earlier in &words[..i] {\n            let mut both = earlier.bytes().zip(later.bytes());\n            match both.find(|(a, b)| a != b) {\n                // Red reči određuje samo prvo mesto na kom se razlikuju.\n                Some((a, b)) => {\n                    before[usize::from(b - b'a')] |= 1 << (a - b'a');\n                }\n                // Kraća reč, koja je početak duže, mora da bude ispred.\n                None if earlier.len() > later.len() => return String::new(),\n                None => {}\n            }\n        }\n    }\n\n    let mut order = String::new();\n    let mut waiting = letters;\n    while waiting != 0 {\n        // Slobodno je slovo koje ne čeka nijedno od preostalih.\n        let mut rest = (0..26_u8).filter(|c| waiting >> c & 1 == 1);\n        let free = rest.find(|&c| before[usize::from(c)] & waiting == 0);\n        let Some(c) = free else {\n            // Preostala slova čekaju jedno drugo u krug.\n            return String::new();\n        };\n        waiting ^= 1 << c;\n        order.push(char::from(b'a' + c));\n    }\n    order\n}\n",
  "finish_order": "pub fn alien_order(words: Vec<String>) -> String {\n    struct Walk {\n        after: [u32; 26],\n        on_path: u32,\n        done: u32,\n        order: Vec<u8>,\n    }\n    impl Walk {\n        // Vraća false čim naiđe na krug. Dubina je najviše 26 poziva.\n        fn finish(&mut self, c: usize) -> bool {\n            self.on_path |= 1 << c;\n            loop {\n                // Slova iza c koja još nisu zapisana.\n                let next = self.after[c] & !self.done;\n                if next & self.on_path != 0 {\n                    // Strelica vodi nazad na sopstveni put.\n                    return false;\n                }\n                if next == 0 {\n                    break;\n                }\n                if !self.finish(next.trailing_zeros() as usize) {\n                    return false;\n                }\n            }\n            self.on_path ^= 1 << c;\n            self.done |= 1 << c;\n            self.order.push(b'a' + c as u8);\n            true\n        }\n    }\n\n    // Skup slova je 32-bitni broj: slovu 'a' pripada najniži bit.\n    let mut letters = 0_u32;\n    for word in &words {\n        for byte in word.bytes() {\n            letters |= 1 << (byte - b'a');\n        }\n    }\n    let mut after = [0_u32; 26];\n    // Dovoljne su susedne reči: ostala pravila slede iz njihovih.\n    for pair in words.windows(2) {\n        let mut both = pair[0].bytes().zip(pair[1].bytes());\n        match both.find(|(a, b)| a != b) {\n            Some((a, b)) => after[usize::from(a - b'a')] |= 1 << (b - b'a'),\n            // Duža reč ispred sopstvenog početka: nijedan red ne valja.\n            None if pair[0].len() > pair[1].len() => return String::new(),\n            None => {}\n        }\n    }\n\n    let mut walk = Walk {\n        after,\n        on_path: 0,\n        done: 0,\n        order: Vec::with_capacity(26),\n    };\n    for c in 0..26 {\n        let new = (letters & !walk.done) >> c & 1 == 1;\n        if new && !walk.finish(c) {\n            return String::new();\n        }\n    }\n    // Prvo zapisano slovo je ono iza kog nema nikoga, dakle poslednje.\n    walk.order.into_iter().rev().map(char::from).collect()\n}\n",
  "kahn": "pub fn alien_order(words: Vec<String>) -> String {\n    // Skup slova je 32-bitni broj: slovu 'a' pripada najniži bit.\n    let mut letters = 0_u32;\n    for word in &words {\n        for byte in word.bytes() {\n            letters |= 1 << (byte - b'a');\n        }\n    }\n    // after[a] je skup slova koja idu posle a, a waiting[b] broj onih koja\n    // b još čeka.\n    let mut after = [0_u32; 26];\n    let mut waiting = [0_u8; 26];\n    // Dovoljne su susedne reči: ostala pravila slede iz njihovih.\n    for pair in words.windows(2) {\n        let mut both = pair[0].bytes().zip(pair[1].bytes());\n        match both.find(|(a, b)| a != b) {\n            Some((a, b)) => {\n                let (a, b) = (usize::from(a - b'a'), usize::from(b - b'a'));\n                // Isto pravilo sme da stigne više puta, a broji se jednom.\n                let known = after[a] >> b & 1 == 1;\n                after[a] |= 1 << b;\n                waiting[b] += u8::from(!known);\n            }\n            // Duža reč ispred sopstvenog početka: nijedan red ne valja.\n            None if pair[0].len() > pair[1].len() => return String::new(),\n            None => {}\n        }\n    }\n\n    // Odgovor je ujedno i red: od `head` udesno su neobrađena slova. Novo\n    // slovo se uvek upiše, a `len` ga primi samo ako nikoga ne čeka. Mesto\n    // više služi za upis posle kog se `len` ne pomera.\n    let (mut order, mut head, mut len) = ([0_u8; 27], 0, 0);\n    for (c, &before) in waiting.iter().enumerate() {\n        order[len] = c as u8;\n        len += usize::from(letters >> c & 1 == 1 && before == 0);\n    }\n    while head < len {\n        let mut next = after[usize::from(order[head])];\n        head += 1;\n        while next != 0 {\n            let b = next.trailing_zeros() as usize;\n            // Skida najniži bit, dakle baš slovo b.\n            next &= next - 1;\n            waiting[b] -= 1;\n            order[len] = b as u8;\n            len += usize::from(waiting[b] == 0);\n        }\n    }\n    if len < letters.count_ones() as usize {\n        // Slova iz kruga nikad ne padnu na nulu.\n        return String::new();\n    }\n    order[..len].iter().map(|&c| char::from(b'a' + c)).collect()\n}\n"
 },
 "bench": {
  "short": [
   {
    "n": 3,
    "all_pairs": 342.6,
    "finish_order": 316.6,
    "kahn": 201.5
   },
   {
    "n": 10,
    "all_pairs": 965.6,
    "finish_order": 568.8,
    "kahn": 448
   },
   {
    "n": 30,
    "all_pairs": 2668.3,
    "finish_order": 1134.3,
    "kahn": 1093.4
   },
   {
    "n": 100,
    "all_pairs": 16132.4,
    "finish_order": 2801.8,
    "kahn": 2974.1
   }
  ],
  "long": [
   {
    "n": 3,
    "all_pairs": 497.3,
    "finish_order": 410.8,
    "kahn": 290.5
   },
   {
    "n": 10,
    "all_pairs": 1212.5,
    "finish_order": 795.3,
    "kahn": 632.1
   },
   {
    "n": 30,
    "all_pairs": 3228.5,
    "finish_order": 1776.7,
    "kahn": 1670.3
   },
   {
    "n": 100,
    "all_pairs": 18157,
    "finish_order": 4856.3,
    "kahn": 4960.9
   }
  ],
  "shared": [
   {
    "n": 3,
    "all_pairs": 684,
    "finish_order": 558.6,
    "kahn": 427.9
   },
   {
    "n": 10,
    "all_pairs": 3965.4,
    "finish_order": 1298.5,
    "kahn": 1196.6
   },
   {
    "n": 30,
    "all_pairs": 27969.4,
    "finish_order": 3345.9,
    "kahn": 3455.2
   },
   {
    "n": 100,
    "all_pairs": 297844.9,
    "finish_order": 10185.4,
    "kahn": 10891
   }
  ],
  "broken": [
   {
    "n": 3,
    "all_pairs": 332.5,
    "finish_order": 305.2,
    "kahn": 202.3
   },
   {
    "n": 10,
    "all_pairs": 911,
    "finish_order": 474,
    "kahn": 392.7
   },
   {
    "n": 30,
    "all_pairs": 2175.4,
    "finish_order": 878.6,
    "kahn": 887.8
   },
   {
    "n": 100,
    "all_pairs": 15339.2,
    "finish_order": 2590.4,
    "kahn": 2651.8
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Graph",
     "graf.html"
    ],
    [
     "Lexicographic order",
     "leksikografski-poredak.html"
    ],
    [
     "Strings",
     "tekst.html"
    ],
    [
     "Topological sort",
     "topolosko-sortiranje.html"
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
     "Kahn's algorithm",
     "kanov-algoritam.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Repeated passes",
     "ponavljanje-prolaza.html"
    ],
    [
     "Three-color DFS",
     "dfs-sa-tri-boje.html"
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
     "Graph",
     "graf.html"
    ],
    [
     "String",
     "string.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "char::from",
     "char-from.html"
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
     "match guards",
     "match-sa-uslovom.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ],
    [
     "windows",
     "windows.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
