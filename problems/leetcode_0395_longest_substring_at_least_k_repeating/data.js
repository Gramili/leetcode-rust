// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "/// Vreme O(n²), dodatna memorija O(1).\npub fn longest_substring(s: String, k: i32) -> i32 {\n    let bytes = s.as_bytes();\n    let mut best = 0;\n    for start in 0..bytes.len() {\n        // Ni ceo ostatak teksta nije duži od nađenog.\n        if bytes.len() - start <= best {\n            break;\n        }\n        let mut counts = [0; 26];\n        // Koliko slova je u delu, a javlja se manje od k puta.\n        let mut short = 0;\n        for (i, &byte) in bytes[start..].iter().enumerate() {\n            let count = &mut counts[usize::from(byte - b'a')];\n            *count += 1;\n            if *count == 1 {\n                short += 1;\n            }\n            if *count == k {\n                short -= 1;\n            }\n            if short == 0 {\n                best = best.max(i + 1);\n            }\n            // Bez prekida: i neispravan deo može kasnije da se popravi.\n        }\n    }\n    best as i32\n}\n",
  "split": "/// Vreme O(n · 26), dodatna memorija O(1): dubina je najviše 26.\npub fn longest_substring(s: String, k: i32) -> i32 {\n    fn longest(part: &[u8], k: usize) -> usize {\n        // Kraći od k nema mesta ni za jedno slovo. Ovde staje i prazan deo.\n        if part.len() < k {\n            return 0;\n        }\n        let mut counts = [0; 26];\n        for &byte in part {\n            counts[usize::from(byte - b'a')] += 1;\n        }\n        // Slovo iz ovog dela, a ima ga manje od k: tu se deo seče.\n        let rare = |byte: &u8| counts[usize::from(byte - b'a')] < k;\n        if !part.iter().any(rare) {\n            return part.len();\n        }\n        // Svaki komad ima bar jednu vrstu slova manje od celog dela.\n        let pieces = part.split(rare);\n        pieces.map(|piece| longest(piece, k)).max().unwrap_or(0)\n    }\n    longest(s.as_bytes(), k as usize) as i32\n}\n",
  "window_per_count": "/// Vreme O(n · 26), dodatna memorija O(1).\npub fn longest_substring(s: String, k: i32) -> i32 {\n    let (bytes, k) = (s.as_bytes(), k as usize);\n    let mut present = [false; 26];\n    for &byte in bytes {\n        present[usize::from(byte - b'a')] = true;\n    }\n    let kinds = present.iter().filter(|x| **x).count();\n    let mut best = 0;\n    // Za `target` vrsta po k komada treba bar target * k mesta.\n    for target in 1..=kinds.min(bytes.len() / k) {\n        let mut counts = [0; 26];\n        // Vrsta u prozoru, i koliko ih ima bar k komada.\n        let (mut distinct, mut enough) = (0, 0);\n        let mut left = 0;\n        for (right, &byte) in bytes.iter().enumerate() {\n            let count = &mut counts[usize::from(byte - b'a')];\n            *count += 1;\n            distinct += usize::from(*count == 1);\n            enough += usize::from(*count == k);\n            // Uz stalan `target` je ovo običan prozor: vrsta je previše.\n            while distinct > target {\n                let count = &mut counts[usize::from(bytes[left] - b'a')];\n                enough -= usize::from(*count == k);\n                distinct -= usize::from(*count == 1);\n                *count -= 1;\n                left += 1;\n            }\n            // Sve vrste iz prozora imaju bar k komada.\n            if enough == distinct {\n                best = best.max(right + 1 - left);\n            }\n        }\n    }\n    best as i32\n}\n"
 },
 "bench": {
  "mixed": [
   {
    "n": 10,
    "brute_force": 122,
    "split": 90.4,
    "window_per_count": 190.9
   },
   {
    "n": 100,
    "brute_force": 10887.5,
    "split": 999.6,
    "window_per_count": 17476.2
   },
   {
    "n": 1000,
    "brute_force": 1038256.8,
    "split": 6332.4,
    "window_per_count": 199080.5
   },
   {
    "n": 10000,
    "brute_force": 103762549,
    "split": 69929.5,
    "window_per_count": 1976103.6
   }
  ],
  "small_k": [
   {
    "n": 10,
    "brute_force": 61,
    "split": 47.9,
    "window_per_count": 184
   },
   {
    "n": 100,
    "brute_force": 9455.4,
    "split": 1314.7,
    "window_per_count": 17402.4
   },
   {
    "n": 1000,
    "brute_force": 2117.2,
    "split": 1732.9,
    "window_per_count": 198625.8
   },
   {
    "n": 10000,
    "brute_force": 21785.5,
    "split": 17006.9,
    "window_per_count": 1960201.6
   }
  ],
  "ladder": [
   {
    "n": 10,
    "brute_force": 118,
    "split": 91.2,
    "window_per_count": 130.9
   },
   {
    "n": 100,
    "brute_force": 9360.4,
    "split": 5467.1,
    "window_per_count": 9002.2
   },
   {
    "n": 1000,
    "brute_force": 109581.1,
    "split": 71254.1,
    "window_per_count": 88168.2
   },
   {
    "n": 10000,
    "brute_force": 1114877.2,
    "split": 730371.1,
    "window_per_count": 893386.6
   }
  ],
  "none": [
   {
    "n": 10,
    "brute_force": 141,
    "split": 69.8,
    "window_per_count": 154.4
   },
   {
    "n": 100,
    "brute_force": 10820,
    "split": 514.6,
    "window_per_count": 14972.9
   },
   {
    "n": 1000,
    "brute_force": 1037849.7,
    "split": 4907.8,
    "window_per_count": 196944.8
   },
   {
    "n": 10000,
    "brute_force": 103834692,
    "split": 48282.7,
    "window_per_count": 1937755.6
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Sliding window",
     "klizni-prozor.html"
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
     "Divide and conquer",
     "podeli-pa-vladaj.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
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
     "String",
     "string.html"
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
     "enumerate",
     "enumerate.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "split",
     "split.html"
    ]
   ]
  ]
 ]
};
