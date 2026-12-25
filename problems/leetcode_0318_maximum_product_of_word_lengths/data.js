// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "all_pairs": "/// Dva skupa slova nemaju ništa zajedničko kad im je presek nula.\npub fn max_product(words: Vec<String>) -> i32 {\n    // bit 0 je a, bit 25 je z; ponovljeno slovo ne menja ništa\n    let bit = |b: u8| 1_u32 << (b - b'a');\n    let letters = |w: &String| w.bytes().fold(0, |set, b| set | bit(b));\n    let sized = words.iter().map(|w| (w.len(), letters(w)));\n    let sets: Vec<(usize, u32)> = sized.collect();\n\n    let mut best = 0;\n    for (i, &(len, set)) in sets.iter().enumerate() {\n        for &(other_len, other) in &sets[i + 1..] {\n            if set & other == 0 {\n                best = best.max(len * other_len);\n            }\n        }\n    }\n    best as i32\n}\n",
  "letter_pairs": "/// Par vredi samo kad nijedno slovo prve reči ne postoji u drugoj.\npub fn max_product(words: Vec<String>) -> i32 {\n    let mut best = 0;\n    for (i, a) in words.iter().enumerate() {\n        // samo reči posle a: par (b, a) je isti kao (a, b)\n        for b in &words[i + 1..] {\n            let common = a.bytes().any(|x| b.bytes().any(|y| x == y));\n            if !common {\n                best = best.max(a.len() * b.len());\n            }\n        }\n    }\n    best as i32\n}\n",
  "longest_first": "use std::cmp::Reverse;\n\n/// Od najdužih ka najkraćim, pa se većina parova i ne pogleda.\npub fn max_product(mut words: Vec<String>) -> i32 {\n    const BLOCK: usize = 16;\n    words.sort_unstable_by_key(|w| Reverse(w.len()));\n    // bit 0 je a, bit 25 je z; ponovljeno slovo ne menja ništa\n    let bit = |b: u8| 1_u32 << (b - b'a');\n    let letters = |w: &String| w.bytes().fold(0, |set, b| set | bit(b));\n    let sets: Vec<u32> = words.iter().map(letters).collect();\n\n    let mut best = 0;\n    for (i, &set) in sets.iter().enumerate() {\n        let len = words[i].len();\n        // sve odavde nadalje je najviše ovoliko dugačko\n        if len * len <= best {\n            break;\n        }\n        // od mesta end nadalje su prekratke da bi proizvod porastao\n        let end = words.partition_point(|w| len * w.len() > best);\n        let apart = |other: &u32| set & other == 0;\n        // blok se pregleda ceo, bez grananja: procesor to radi uporedo\n        let any = |b: &[u32]| b.iter().fold(false, |hit, o| hit | apart(o));\n        let mut blocks = sets[i..end].chunks(BLOCK);\n        if let Some(k) = blocks.position(any) {\n            // prva takva reč je i najduža, pa dalje ne treba tražiti\n            let from = i + k * BLOCK;\n            let skip = sets[from..end].iter().position(apart).unwrap_or(0);\n            best = len * words[from + skip].len();\n        }\n    }\n    best as i32\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "letter_pairs": 1204.1,
    "all_pairs": 439.6,
    "longest_first": 386.6
   },
   {
    "n": 100,
    "letter_pairs": 109767.7,
    "all_pairs": 17478.5,
    "longest_first": 3221.8
   },
   {
    "n": 1000,
    "letter_pairs": 10745114.5,
    "all_pairs": 1359271.8,
    "longest_first": 29231.9
   }
  ],
  "shared": [
   {
    "n": 10,
    "letter_pairs": 1013.5,
    "all_pairs": 290.2,
    "longest_first": 473.4
   },
   {
    "n": 100,
    "letter_pairs": 77768,
    "all_pairs": 5327.3,
    "longest_first": 7168
   },
   {
    "n": 1000,
    "letter_pairs": 7910535,
    "all_pairs": 228968.6,
    "longest_first": 181380.6
   }
  ],
  "long": [
   {
    "n": 10,
    "letter_pairs": 12927059,
    "all_pairs": 3878.4,
    "longest_first": 3769
   },
   {
    "n": 100,
    "letter_pairs": null,
    "all_pairs": 36622.2,
    "longest_first": 28455.7
   },
   {
    "n": 1000,
    "letter_pairs": null,
    "all_pairs": 736817,
    "longest_first": 309947.3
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
     "Bit manipulation",
     "operacije-nad-bitovima.html"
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
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Pruning",
     "odsecanje.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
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
     "chunks",
     "chunks.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "fold",
     "fold.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ],
    [
     "position",
     "position.html"
    ],
    [
     "Reverse",
     "reverse.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "sort_unstable_by_key",
     "sort-unstable-by-key.html"
    ]
   ]
  ]
 ]
};
