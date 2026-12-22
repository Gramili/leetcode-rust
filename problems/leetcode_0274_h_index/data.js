// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn h_index(citations: Vec<i32>) -> i32 {\n    // Više od broja radova h ne može da bude.\n    for h in (1..=citations.len() as i32).rev() {\n        let enough = citations.iter().filter(|&&c| c >= h).count();\n        if enough >= h as usize {\n            return h;\n        }\n    }\n    0\n}\n",
  "counting": "pub fn h_index(citations: Vec<i32>) -> i32 {\n    let n = citations.len();\n    // papers[c] je broj radova sa c citata, a papers[n] onih sa n ili više.\n    let mut papers = vec![0_u32; n + 1];\n    for c in citations {\n        // h je najviše n, pa se veći brojevi ne moraju razlikovati.\n        papers[(c as usize).min(n)] += 1;\n    }\n    let mut at_least = 0;\n    for h in (1..=n).rev() {\n        // Sada su izbrojani svi radovi sa bar h citata.\n        at_least += papers[h] as usize;\n        if at_least >= h {\n            return h as i32;\n        }\n    }\n    0\n}\n",
  "select": "pub fn h_index(mut citations: Vec<i32>) -> i32 {\n    // Radovi iz `rest` još nisu odlučeni, a h radova pre njih jeste.\n    let mut rest = citations.as_mut_slice();\n    let mut h = 0;\n    while !rest.is_empty() {\n        let middle = rest.len() / 2;\n        // Levo ostaju radovi sa bar toliko citata, desno sa najviše toliko.\n        let (more, &mut c, fewer) = rest.select_nth_unstable_by(middle, |a, b| b.cmp(a));\n        if c as usize > h + middle {\n            // Važi za srednji, pa i za sve levo od njega.\n            h += middle + 1;\n            rest = fewer;\n        } else {\n            // Ne važi za srednji, pa ne važi ni desno od njega.\n            rest = more;\n        }\n    }\n    h as i32\n}\n",
  "sort": "pub fn h_index(mut citations: Vec<i32>) -> i32 {\n    // Zamenjeni a i b: opadajući red.\n    citations.sort_unstable_by(|a, b| b.cmp(a));\n    let mut h = 0;\n    for c in citations {\n        // Ispred ovog rada je njih h, i svi imaju bar koliko i on.\n        if c <= h {\n            break;\n        }\n        h += 1;\n    }\n    h\n}\n"
 },
 "bench": {
  "even": [
   {
    "n": 10,
    "brute_force": 21.4,
    "sort": 132.6,
    "select": 115.7,
    "counting": 55.3
   },
   {
    "n": 30,
    "brute_force": 41.8,
    "sort": 206.9,
    "select": 282.7,
    "counting": 118
   },
   {
    "n": 100,
    "brute_force": 353.2,
    "sort": 917,
    "select": 798,
    "counting": 241.6
   },
   {
    "n": 1000,
    "brute_force": 141285.5,
    "sort": 11594.9,
    "select": 4936,
    "counting": 1737.2
   },
   {
    "n": 5000,
    "brute_force": 5767361.8,
    "sort": 66200.5,
    "select": 20316.7,
    "counting": 10622.1
   }
  ],
  "skewed": [
   {
    "n": 10,
    "brute_force": 70.9,
    "sort": 92,
    "select": 122.7,
    "counting": 71.6
   },
   {
    "n": 30,
    "brute_force": 321.4,
    "sort": 187,
    "select": 235.7,
    "counting": 122.8
   },
   {
    "n": 100,
    "brute_force": 2838.8,
    "sort": 563.7,
    "select": 622.1,
    "counting": 305.5
   },
   {
    "n": 1000,
    "brute_force": 277035,
    "sort": 4329.5,
    "select": 4138.2,
    "counting": 2524.7
   },
   {
    "n": 5000,
    "brute_force": 6829047.7,
    "sort": 19396.6,
    "select": 18097.7,
    "counting": 12404.8
   }
  ],
  "few": [
   {
    "n": 10,
    "brute_force": 73.4,
    "sort": 102.1,
    "select": 130,
    "counting": 72
   },
   {
    "n": 30,
    "brute_force": 349.7,
    "sort": 180.9,
    "select": 203.4,
    "counting": 134.5
   },
   {
    "n": 100,
    "brute_force": 3046.5,
    "sort": 630.6,
    "select": 487.9,
    "counting": 315.5
   },
   {
    "n": 1000,
    "brute_force": 281438.2,
    "sort": 3160.4,
    "select": 3679.8,
    "counting": 2453.8
   },
   {
    "n": 5000,
    "brute_force": 6914766.6,
    "sort": 15024.2,
    "select": 17388.8,
    "counting": 11929.1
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
     "Sorting",
     "sortiranje.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Quickselect",
     "izbor-k-tog-elementa.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ],
    [
     "Value buckets",
     "kante-po-vrednosti.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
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
     "rev",
     "rev.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "sort_by",
     "sort-by.html"
    ]
   ]
  ]
 ]
};
