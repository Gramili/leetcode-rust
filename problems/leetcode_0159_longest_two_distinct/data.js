// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn length_of_longest_substring_two_distinct(s: String) -> i32 {\n    let bytes = s.as_bytes();\n    let mut best = 0;\n    for start in 0..bytes.len() {\n        // Za svaki početak nova, prazna tabela viđenih znakova.\n        let mut seen = [false; 128];\n        let mut distinct = 0;\n        let mut len = 0usize;\n        for &byte in &bytes[start..] {\n            let slot = &mut seen[usize::from(byte)];\n            if !*slot {\n                // Nov znak; treći različit završava ovaj početak.\n                if distinct == 2 {\n                    break;\n                }\n                *slot = true;\n                distinct += 1;\n            }\n            len += 1;\n        }\n        best = best.max(len);\n    }\n    best as i32\n}\n",
  "last_run": "pub fn length_of_longest_substring_two_distinct(s: String) -> i32 {\n    // Poslednji znak i onaj drugi u prozoru. Nula znači „nema ga“:\n    // tekst ima samo slova, pa se nula u njemu ne javlja.\n    let (mut last, mut other) = (0u8, 0u8);\n    // Dužina najdužeg ispravnog dela koji se završava ovde.\n    let mut window = 0;\n    // Koliko se puta last ponovio zaredom, na samom kraju.\n    let mut run = 0;\n    let mut best = 0;\n    for byte in s.bytes() {\n        let same = byte == last;\n        // Znak iz para produžava prozor. Treći znak ostavlja od\n        // prozora samo poslednji niz istih, plus sebe.\n        window = if same || byte == other {\n            window + 1\n        } else {\n            run + 1\n        };\n        // Isti znak produžava niz; drugačiji počinje nov niz, a\n        // dosadašnji poslednji postaje onaj drugi.\n        run = if same { run + 1 } else { 1 };\n        other = if same { other } else { last };\n        last = byte;\n        best = best.max(window);\n    }\n    best\n}\n",
  "window_counts": "pub fn length_of_longest_substring_two_distinct(s: String) -> i32 {\n    let bytes = s.as_bytes();\n    // Za svaki ASCII znak: koliko ga ima u prozoru.\n    let mut counts = [0u32; 128];\n    // Koliko polja u tabeli nije nula.\n    let mut distinct = 0;\n    let mut left = 0;\n    let mut best = 0;\n    for (right, &byte) in bytes.iter().enumerate() {\n        let slot = &mut counts[usize::from(byte)];\n        if *slot == 0 {\n            distinct += 1;\n        }\n        *slot += 1;\n        // Previše različitih: levi kraj ide napred, znak po znak.\n        while distinct > 2 {\n            let gone = &mut counts[usize::from(bytes[left])];\n            *gone -= 1;\n            if *gone == 0 {\n                distinct -= 1;\n            }\n            left += 1;\n        }\n        best = best.max(right + 1 - left);\n    }\n    best as i32\n}\n",
  "window_map": "use std::collections::HashMap;\n\npub fn length_of_longest_substring_two_distinct(s: String) -> i32 {\n    let bytes = s.as_bytes();\n    // Znak -> koliko ga ima u prozoru. Ključ postoji samo dok je\n    // broj veći od nule, pa je len() broj različitih znakova.\n    let mut counts: HashMap<u8, usize> = HashMap::new();\n    let mut left = 0;\n    let mut best = 0;\n    for (right, &byte) in bytes.iter().enumerate() {\n        *counts.entry(byte).or_insert(0) += 1;\n        // Treći različit znak: skraćuj sleva dok jedan ne nestane.\n        while counts.len() > 2 {\n            let gone = bytes[left];\n            let count = counts.get_mut(&gone).unwrap();\n            *count -= 1;\n            if *count == 0 {\n                counts.remove(&gone);\n            }\n            left += 1;\n        }\n        best = best.max(right + 1 - left);\n    }\n    best as i32\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 78.3,
    "window_map": 439,
    "window_counts": 59.7,
    "last_run": 47.1
   },
   {
    "n": 30,
    "brute_force": 181.5,
    "window_map": 1359,
    "window_counts": 112,
    "last_run": 88.8
   },
   {
    "n": 100,
    "brute_force": 548.4,
    "window_map": 4520.6,
    "window_counts": 260.4,
    "last_run": 206.1
   },
   {
    "n": 300,
    "brute_force": 1659.9,
    "window_map": 13514.7,
    "window_counts": 706.8,
    "last_run": 566.2
   },
   {
    "n": 1000,
    "brute_force": 5441.5,
    "window_map": 45168.5,
    "window_counts": 2393,
    "last_run": 1824.4
   },
   {
    "n": 3000,
    "brute_force": 16201.7,
    "window_map": 135873.5,
    "window_counts": 7281.1,
    "last_run": 5419.1
   },
   {
    "n": 10000,
    "brute_force": 54018.7,
    "window_map": 453139.1,
    "window_counts": 25555.1,
    "last_run": 17854.8
   },
   {
    "n": 100000,
    "brute_force": 534939.6,
    "window_map": 4532304,
    "window_counts": 272644.8,
    "last_run": 175867
   }
  ],
  "rare": [
   {
    "n": 10,
    "brute_force": 100.2,
    "window_map": 210.5,
    "window_counts": 55.5,
    "last_run": 47.7
   },
   {
    "n": 30,
    "brute_force": 481.8,
    "window_map": 501.7,
    "window_counts": 85.7,
    "last_run": 82.2
   },
   {
    "n": 100,
    "brute_force": 4839.7,
    "window_map": 1520.4,
    "window_counts": 199.6,
    "last_run": 205
   },
   {
    "n": 300,
    "brute_force": 33039,
    "window_map": 8006.3,
    "window_counts": 810.1,
    "last_run": 566.9
   },
   {
    "n": 1000,
    "brute_force": 100251.5,
    "window_map": 26789.6,
    "window_counts": 2687.2,
    "last_run": 1826
   },
   {
    "n": 3000,
    "brute_force": 328280.5,
    "window_map": 82002.5,
    "window_counts": 8045.4,
    "last_run": 5419.1
   },
   {
    "n": 10000,
    "brute_force": 3393399.3,
    "window_map": 274046.2,
    "window_counts": 26213.4,
    "last_run": 17858.3
   },
   {
    "n": 100000,
    "brute_force": 36706931,
    "window_map": 2744559,
    "window_counts": 257998.6,
    "last_run": 175856.3
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Strings",
     "tekst.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Grouping consecutive runs",
     "grupisanje-uzastopnih.html"
    ],
    [
     "Sliding window",
     "klizni-prozor.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Array",
     "niz.html"
    ],
    [
     "HashMap",
     "hashmap.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "as_bytes",
     "as-bytes.html"
    ],
    [
     "entry",
     "entry.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ]
   ]
  ]
 ]
};
